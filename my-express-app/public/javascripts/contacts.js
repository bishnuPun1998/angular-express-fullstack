(function () {
  'use strict';

  var API_URL = '/api/contacts';
  var $ = function (id) { return document.getElementById(id); };

  var state = { page: 1, requestId: 0 };

  // ---------- tiny API helper ----------
  function api(method, url, body) {
    var options = { method: method, headers: {} };

    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }

    return fetch(url, options).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (json) {
        if (!res.ok) {
          var err = new Error((json && json.message) || 'Request failed (' + res.status + ')');
          err.status = res.status;
          err.errors = json && json.errors;
          throw err;
        }
        return json;
      });
    });
  }

  // ---------- DOM helper (uses textContent => no XSS) ----------
  function el(tag, text, className) {
    var node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function truncate(text, max) {
    return text.length > max ? text.slice(0, max) + '...' : text;
  }

  // ---------- build the standard list payload from the UI ----------
  function buildPayload() {
    var sortParts = $('sort').value.split(':');
    var filter = {};

    if ($('filter-status').value) filter.status = $('filter-status').value;
    if ($('filter-category').value) filter.category = $('filter-category').value;

    var from = $('date-from').value;
    var to = $('date-to').value;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.from = from;
      if (to) filter.createdAt.to = to;
    }

    var payload = {
      page: state.page,
      limit: Number($('limit').value),
      sort: [{ field: sortParts[0], order: sortParts[1] }],
      filter: filter
    };

    var search = $('search').value.trim();
    if (search) payload.search = search;

    return payload;
  }

  // ---------- load + render list ----------
  function load() {
    var payload = buildPayload();
    var thisRequest = ++state.requestId;

    $('payload-preview').textContent = JSON.stringify(payload, null, 2);

    return api('POST', API_URL + '/search', payload)
      .then(function (res) {
        if (thisRequest !== state.requestId) return; // a newer request superseded this one

        $('meta-preview').textContent = JSON.stringify(res.meta, null, 2);

        // e.g. we deleted the last row of the last page -> go back one page
        if (res.meta.totalPages > 0 && state.page > res.meta.totalPages) {
          state.page = res.meta.totalPages;
          return load();
        }

        renderRows(res.data);
        renderPager(res.meta);
      })
      .catch(function (err) {
        if (thisRequest !== state.requestId) return;
        renderRows([]);
        $('empty-state').hidden = false;
        $('empty-state').textContent = 'Could not load messages: ' + err.message;
      });
  }

  function renderRows(items) {
    var body = $('contacts-body');
    body.textContent = '';

    $('empty-state').hidden = items.length > 0;
    $('empty-state').textContent = 'No messages match your filters.';

    items.forEach(function (item) {
      var tr = document.createElement('tr');

      tr.appendChild(el('td', item.name));
      tr.appendChild(el('td', item.email));
      tr.appendChild(el('td', item.category));

      var subject = el('td', truncate(item.subject, 40));
      subject.title = item.subject;
      tr.appendChild(subject);

      var message = el('td', truncate(item.message, 60));
      message.title = item.message;
      tr.appendChild(message);

      // status dropdown -> PATCH
      var statusCell = document.createElement('td');
      statusCell.appendChild(buildStatusSelect(item));
      tr.appendChild(statusCell);

      tr.appendChild(el('td', new Date(item.createdAt).toLocaleString()));

      // delete -> DELETE
      var actions = document.createElement('td');
      var del = el('button', 'Delete');
      del.type = 'button';
      del.addEventListener('click', function () { removeContact(item); });
      actions.appendChild(del);
      tr.appendChild(actions);

      body.appendChild(tr);
    });
  }

  function buildStatusSelect(item) {
    var select = document.createElement('select');

    Array.prototype.forEach.call($('filter-status').options, function (opt) {
      if (!opt.value) return;
      var o = el('option', opt.textContent);
      o.value = opt.value;
      if (opt.value === item.status) o.selected = true;
      select.appendChild(o);
    });

    select.addEventListener('change', function () {
      var previous = item.status;
      select.disabled = true;

      api('PATCH', API_URL + '/' + item.id, { status: select.value })
        .then(function (res) { item.status = res.data.status; })
        .catch(function (err) { select.value = previous; alert(err.message); })
        .then(function () { select.disabled = false; });
    });

    return select;
  }

  function renderPager(meta) {
    $('page-info').textContent =
      'Page ' + meta.page + ' of ' + (meta.totalPages || 1) + '  -  ' + meta.total + ' total';
    $('prev').disabled = !meta.hasPrevPage;
    $('next').disabled = !meta.hasNextPage;
  }

  function removeContact(item) {
    if (!confirm('Delete the message from ' + item.name + '?')) return;

    api('DELETE', API_URL + '/' + item.id)
      .then(load)
      .catch(function (err) { alert(err.message); });
  }

  // ---------- form submit -> POST /api/contacts ----------
  function clearErrors() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-error-for]'), function (n) {
      n.textContent = '';
    });
    $('form-status').textContent = '';
    $('form-status').className = '';
  }

  function showFieldError(field, message) {
    var target = document.querySelector('[data-error-for="' + field + '"]');
    if (target) target.textContent = message;
  }

  $('contact-form').addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();

    var form = event.target;
    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });

    var button = $('submit-btn');
    button.disabled = true;
    $('form-status').textContent = 'Submitting...';

    api('POST', API_URL, data)
      .then(function (res) {
        form.reset();
        $('form-status').textContent = res.message;
        $('form-status').className = 'ok';
        state.page = 1;
        return load();
      })
      .catch(function (err) {
        $('form-status').textContent = err.message;
        $('form-status').className = 'fail';
        (err.errors || []).forEach(function (e) { if (e.field) showFieldError(e.field, e.message); });
      })
      .then(function () { button.disabled = false; });
  });

  // ---------- toolbar wiring ----------
  function resetPageAndLoad() { state.page = 1; load(); }

  var searchTimer;
  $('search').addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(resetPageAndLoad, 300); // debounce typing
  });

  ['filter-status', 'filter-category', 'date-from', 'date-to', 'sort', 'limit'].forEach(function (id) {
    $(id).addEventListener('change', resetPageAndLoad);
  });

  $('reset').addEventListener('click', function () {
    $('search').value = '';
    $('filter-status').value = '';
    $('filter-category').value = '';
    $('date-from').value = '';
    $('date-to').value = '';
    $('sort').value = 'createdAt:desc';
    $('limit').value = '10';
    resetPageAndLoad();
  });

  $('prev').addEventListener('click', function () { state.page = Math.max(1, state.page - 1); load(); });
  $('next').addEventListener('click', function () { state.page += 1; load(); });

  load();
})();
