const ApiError = require('./api-error');

/**
 * Turns the "standard list payload" into a safe MongoDB query.
 *
 * Accepted input (works for req.body on POST /search AND req.query on GET):
 *   {
 *     page:   1,
 *     limit:  10,
 *     sort:   [{ field: 'createdAt', order: 'desc' }]   // or "createdAt:desc,name:asc"
 *     search: 'john',
 *     filter: { status: 'new', category: ['sales','support'], createdAt: { from, to } }
 *   }
 *
 * Nothing from the client reaches MongoDB unchecked: sort fields, filter keys and
 * enum values are whitelisted via `config`, and search text is regex-escaped.
 */

const MAX_SEARCH_LENGTH = 100;
const MAX_SORT_FIELDS = 5;

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isEmpty = (v) =>
    v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

// ---------- pagination ----------

const parsePositiveInt = (value, name, fallback) => {
    if (value === undefined || value === null || value === '') return fallback;

    const n = Number(value);

    if (!Number.isSafeInteger(n) || n < 1) {
        throw new ApiError(400, `"${name}" must be a positive integer`);
    }

    return n;
};

const parsePagination = (input, config) => {
    const page = parsePositiveInt(input.page, 'page', 1);
    let limit = parsePositiveInt(input.limit, 'limit', config.defaultLimit);

    if (limit > config.maxLimit) limit = config.maxLimit; // clamp, don't fail

    return { page, limit, skip: (page - 1) * limit };
};

// ---------- sorting ----------

const parseSortToken = (token) => {
    const [rawField = '', rawOrder] = String(token).split(':');
    let field = rawField.trim();
    let order = rawOrder;

    if (field.startsWith('-')) {          // "-createdAt" shorthand
        field = field.slice(1);
        order = 'desc';
    }

    return { field, order };
};

const normalizeSortInput = (input) => {
    const { sort, sortBy, sortOrder } = input;

    if (Array.isArray(sort)) {
        return sort.map((item) => (typeof item === 'string' ? parseSortToken(item) : item));
    }

    if (isPlainObject(sort)) {
        // { createdAt: 'desc' }  or  qs-style { '0': { field, order } }
        return Object.entries(sort).map(([key, value]) =>
            isPlainObject(value) ? value : { field: key, order: value }
        );
    }

    if (typeof sort === 'string' && sort.trim()) {
        return sort.split(',').filter(Boolean).map(parseSortToken);
    }

    if (typeof sortBy === 'string' && sortBy.trim()) {
        return [{ field: sortBy.trim(), order: sortOrder }];
    }

    return [];
};

const parseSort = (input, config) => {
    const items = normalizeSortInput(input);

    if (items.length > MAX_SORT_FIELDS) {
        throw new ApiError(400, `You can sort by at most ${MAX_SORT_FIELDS} fields`);
    }

    const applied = [];
    const seen = new Set();

    for (const item of items) {
        if (!isPlainObject(item) || typeof item.field !== 'string') {
            throw new ApiError(400, 'Each sort entry needs a "field"');
        }

        if (!config.sortable.includes(item.field)) {
            throw new ApiError(
                400,
                `Cannot sort by "${item.field}". Allowed: ${config.sortable.join(', ')}`
            );
        }

        const order = String(item.order ?? 'asc').toLowerCase();

        if (!['asc', 'desc'].includes(order)) {
            throw new ApiError(400, `Sort order must be "asc" or "desc" (got "${item.order}")`);
        }

        if (seen.has(item.field)) continue;
        seen.add(item.field);
        applied.push({ field: item.field, order });
    }

    const finalSort = applied.length ? applied : config.defaultSort;

    const mongoSort = {};
    finalSort.forEach(({ field, order }) => {
        mongoSort[field] = order === 'asc' ? 1 : -1;
    });

    // Stable tie-breaker so rows never jump between pages.
    if (!('_id' in mongoSort)) mongoSort._id = -1;

    return { mongoSort, applied: finalSort };
};

// ---------- filtering ----------

const parseDateBound = (raw, key, bound) => {
    if (typeof raw !== 'string' && typeof raw !== 'number') {
        throw new ApiError(400, `Invalid date for "${key}.${bound}"`);
    }

    const dateOnly = typeof raw === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw);
    // "to: 2026-10-12" should include the whole day
    const date = new Date(dateOnly && bound === 'to' ? `${raw}T23:59:59.999Z` : raw);

    if (Number.isNaN(date.getTime())) {
        throw new ApiError(400, `Invalid date for "${key}.${bound}"`);
    }

    return date;
};

const FILTER_PARSERS = {
    // value | "a,b" | ["a","b"]  -> equality / $in, restricted to allowed values
    enum: (key, value, def) => {
        const parts = Array.isArray(value) ? value : String(value).split(',');

        const list = parts
            .map((v) => {
                if (typeof v !== 'string') {
                    throw new ApiError(400, `Invalid value for filter "${key}"`);
                }
                return v.trim();
            })
            .filter(Boolean);

        const invalid = list.filter((v) => !def.values.includes(v));

        if (invalid.length) {
            throw new ApiError(
                400,
                `Invalid ${key}: ${invalid.join(', ')}. Allowed: ${def.values.join(', ')}`
            );
        }

        return {
            mongo: list.length === 1 ? list[0] : { $in: list },
            applied: list
        };
    },

    // exact match on a string
    string: (key, value, def) => {
        if (typeof value !== 'string') {
            throw new ApiError(400, `Filter "${key}" must be a string`);
        }

        let v = value.trim();
        if (def.lowercase) v = v.toLowerCase();

        return { mongo: v, applied: v };
    },

    // { from, to }  (ISO date or datetime)
    dateRange: (key, value) => {
        if (!isPlainObject(value)) {
            throw new ApiError(400, `Filter "${key}" must be an object like { "from": "...", "to": "..." }`);
        }

        const unknown = Object.keys(value).filter((k) => !['from', 'to'].includes(k));
        if (unknown.length) {
            throw new ApiError(400, `Unknown key(s) in "${key}": ${unknown.join(', ')}. Use "from" and/or "to"`);
        }

        const range = {};
        const applied = {};

        if (!isEmpty(value.from)) {
            range.$gte = parseDateBound(value.from, key, 'from');
            applied.from = range.$gte.toISOString();
        }

        if (!isEmpty(value.to)) {
            range.$lte = parseDateBound(value.to, key, 'to');
            applied.to = range.$lte.toISOString();
        }

        if (range.$gte && range.$lte && range.$gte > range.$lte) {
            throw new ApiError(400, `"${key}.from" must be before "${key}.to"`);
        }

        return { mongo: range, applied };
    }
};

const parseFilter = (input, config) => {
    const raw = isPlainObject(input.filter) ? { ...input.filter } : {};

    // Convenience for GET:  /api/contacts?status=new&category=sales
    for (const [key, def] of Object.entries(config.filters)) {
        if (def.type !== 'dateRange' && raw[key] === undefined && input[key] !== undefined) {
            raw[key] = input[key];
        }
    }

    const unknown = Object.keys(raw).filter((k) => !config.filters[k]);

    if (unknown.length) {
        throw new ApiError(
            400,
            `Unknown filter(s): ${unknown.join(', ')}. Allowed: ${Object.keys(config.filters).join(', ')}`
        );
    }

    const mongo = {};
    const applied = {};

    for (const [key, value] of Object.entries(raw)) {
        if (isEmpty(value)) continue;

        const def = config.filters[key];
        const parsed = FILTER_PARSERS[def.type](key, value, def);

        mongo[key] = parsed.mongo;
        applied[key] = parsed.applied;
    }

    return { mongo, applied };
};

// ---------- search ----------

const parseSearch = (input, config) => {
    const raw = input.search ?? input.q;

    if (isEmpty(raw)) return { clause: {}, applied: null };

    if (typeof raw !== 'string') {
        throw new ApiError(400, '"search" must be a string');
    }

    const text = raw.trim().slice(0, MAX_SEARCH_LENGTH);

    if (!text) return { clause: {}, applied: null };

    const regex = escapeRegex(text);

    return {
        clause: {
            $or: config.searchable.map((field) => ({
                [field]: { $regex: regex, $options: 'i' }
            }))
        },
        applied: text
    };
};

// ---------- public API ----------

const buildListQuery = (input, config) => {
    const source = isPlainObject(input) ? input : {};

    const { page, limit, skip } = parsePagination(source, config);
    const { mongoSort, applied: appliedSort } = parseSort(source, config);
    const { mongo: filterMongo, applied: appliedFilter } = parseFilter(source, config);
    const { clause: searchClause, applied: appliedSearch } = parseSearch(source, config);

    return {
        filter: { ...filterMongo, ...searchClause },
        sort: mongoSort,
        skip,
        limit,
        page,
        applied: {
            search: appliedSearch,
            filter: appliedFilter,
            sort: appliedSort
        }
    };
};

const buildMeta = ({ page, limit, total, applied }) => {
    const totalPages = Math.ceil(total / limit);

    return {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1 && totalPages > 0,
        ...applied
    };
};

module.exports = { buildListQuery, buildMeta };