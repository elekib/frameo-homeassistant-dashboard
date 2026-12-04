'use strict';
// The to-do card on the Home tab and its add sheet.

// --- to-do list (a Home Assistant todo.* entity) ---

// todo.get_items response -> open items, dated ones first (soonest first), then undated in list order.
function parseTodos(result, eid) {
  var items = result && result.response && result.response[eid] && result.response[eid].items;
  if (!items) return [];
  var open = items.filter(function (i) { return i.status !== 'completed'; }).map(function (i, n) {
    return {
      uid: i.uid,
      summary: cleanTitle(i.summary || ''),
      due: i.due ? parseDate(i.due) : null,
      dueHasTime: !!i.due && i.due.length > 10,
      n: n,
    };
  });
  open.sort(function (a, b) {
    if (a.due && b.due) return (a.due - b.due) || (a.n - b.n);
    if (a.due || b.due) return a.due ? -1 : 1;
    return a.n - b.n;
  });
  return open;
}

// "18:00", "Tomorrow 09:00", "Mon 20 Oct"; a past due time is flagged overdue.
function todoDue(item, now) {
  if (!item.due) return { text: '', overdue: false };
  var diff = dayDiff(item.due, now);
  var day = diff === 0 ? '' : diff === 1 ? 'Tomorrow' : shortDate(item.due);
  var time = item.dueHasTime ? formatTime(item.due) : '';
  var overdue = item.dueHasTime ? item.due < now : diff < 0;
  return { text: (day && time ? day + ' ' : day) + time || 'Today', overdue: overdue };
}

// Quick reminder choices for a new item; the frame has no date picker, so these are presets.
function reminderOptions(now) {
  var opts = [{ id: 'none', label: 'No reminder', due: null }];
  opts.push({ id: 'hour', label: 'In 1 hour', due: new Date(now.getTime() + 3600000) });
  var evening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 0);
  if (evening - now > 30 * 60000) opts.push({ id: 'evening', label: 'This evening', due: evening });
  var tomorrow = addDays(now, 1);
  opts.push({ id: 'morning', label: 'Tomorrow 09:00',
    due: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 9, 0) });
  return opts;
}


function todoCard(ctx) {
  var cfg = ctx.cfg;
  var $ = ctx.$;
  var setText = ctx.setText;
  var setHTML = ctx.setHTML;
  var esc = ctx.esc;
  var sendAll = ctx.sendAll;
  var state = null;
  var todoReady = false; // the first snapshot only seeds the store; the list is fetched on connect

  var todos = [];

  function renderTodos() {
    var now = new Date();
    setText('todo-count', todos.length + ' open');
    setHTML('todo-list', todos.map(function (t) {
      var d = todoDue(t, now);
      return '<div class="todo" data-uid="' + esc(t.uid) + '"><span class="todo-box"></span>' +
        '<span class="todo-title">' + esc(t.summary) + '</span>' +
        (d.text ? '<span class="todo-due' + (d.overdue ? ' overdue' : '') + '">' + d.text + '</span>' : '') + '</div>';
    }).join('') || '<div class="muted">Nothing to do</div>');
  }

  function refetchTodos() {
    if (cfg.todo && state && state.subId) sendAll(refresh(state, cfg, 'todo').send);
  }

  // frame-1: the add sheet makes a to-do (on cfg.todo, a Local To-do list) or a calendar event (cfg.events),
  // with a day, a time and up to two alerts. The alerts are written into the description as "Alerts: A, B"
  // (minutes before; "-" for none); HA's "Frame: reminders and event alerts" automation reads them and shows
  // A on this frame with sound and pushes B to the phone.
  var ALERTS = [['-', 'None'], ['0', 'At time'], ['5', '5 min'], ['15', '15 min'], ['30', '30 min'], ['60', '1 hr'], ['1440', '1 day']];
  var DURS = [[30, '30 min'], [60, '1 hr'], [120, '2 hr'], [180, '3 hr']];
  var TIMES = [[null, ''], [540, '9 AM'], [720, '12 PM'], [1080, '6 PM'], [1260, '9 PM']];
  var f = null; // the sheet's form

  function chips(id, list, cur, attr) {
    setHTML(id, list.map(function (o) {
      return '<button class="seg' + (String(o[0]) === String(cur) ? ' on' : '') + '" data-' + attr + '="' + o[0] + '"><span class="chk">' + CHECK + '</span>' + o[1] + '</button>';
    }).join(''));
  }

  function nextQuarter(now) { return Math.ceil((now.getHours() * 60 + now.getMinutes() + 1) / 15) * 15; }

  function renderForm() {
    var now = new Date();
    $('todo-kind').innerHTML = [['todo', 'To-do'], ['event', 'Calendar event']].map(function (k) {
      return '<button class="seg' + (f.kind === k[0] ? ' on' : '') + '" data-k="' + k[0] + '"><span class="chk">' + CHECK + '</span>' + k[1] + '</button>';
    }).join('');
    if (!cfg.events) $('todo-kind').style.display = 'none';
    $('todo-input').placeholder = f.kind === 'event' ? 'Event name' : 'What needs doing?';
    var days = [];
    for (var d = 0; d < 7; d++) {
      var day = addDays(now, d);
      days.push([d, d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : DAYS[day.getDay()].slice(0, 3) + ' ' + day.getDate()]);
    }
    chips('todo-day', days, f.day, 'd');
    var times = TIMES.map(function (t) { return t[0] === null ? [null, f.kind === 'event' ? 'All day' : 'No time'] : t; });
    chips('todo-time', times, f.time === null ? null : (TIMES.some(function (t) { return t[0] === f.time; }) ? f.time : 'x'), 't');
    var hasTime = f.time !== null;
    $('todo-clock').className = hasTime ? '' : 'off';
    setText('todo-tval', hasTime ? formatTime(new Date(2000, 0, 1, Math.floor(f.time / 60), f.time % 60)) : '–');
    $('todo-dur-wrap').style.display = f.kind === 'event' && hasTime ? '' : 'none';
    chips('todo-dur', DURS, f.dur, 'u');
    $('todo-alerts').style.display = hasTime ? '' : 'none';
    chips('todo-a1', ALERTS, f.a1, 'a');
    chips('todo-a2', ALERTS, f.a2, 'a');
    if (cfg.alerts && cfg.alerts.phoneName) setText('todo-a2-lbl', 'Second alert to ' + cfg.alerts.phoneName);
  }

  function setKind(k) {
    f.kind = k;
    f.a1 = k === 'event' ? '15' : '0';
    f.a2 = '-';
    if (k === 'event' && f.time === null) f.time = nextQuarter(new Date()) % 1440;
    renderForm();
  }

  function openTodoSheet() {
    f = { kind: 'todo', day: 0, time: null, dur: 60, a1: '0', a2: '-' };
    $('todo-input').value = '';
    renderForm();
    $('scrim').style.display = '';
    $('todo-sheet').style.display = '';
    $('todo-input').focus();
  }

  function closeTodoSheet() {
    $('todo-input').blur();
    $('scrim').style.display = 'none';
    $('todo-sheet').style.display = 'none';
  }

  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function saveTodo() {
    var text = $('todo-input').value.replace(/\s+/g, ' ').trim();
    if (!text) { ctx.toast('Type a name first'); return; }
    if (!state || !state.subId) { ctx.toast('Not connected to Home Assistant yet — try again in a moment'); return; }
    var day = addDays(new Date(), f.day);
    var start = f.time === null ? null : new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(f.time / 60), f.time % 60);
    var alerts = start ? 'Alerts: ' + f.a1 + ', ' + f.a2 : '';
    if (f.kind === 'event') {
      var ev = { summary: text };
      if (alerts) ev.description = alerts;
      if (start) { ev.start_date_time = localIso(start); ev.end_date_time = localIso(new Date(start.getTime() + f.dur * 60000)); }
      else { ev.start_date = ymd(day); ev.end_date = ymd(addDays(day, 1)); }
      sendAll(serviceCall(state, 'calendar', 'create_event', cfg.events, ev).send);
      ctx.toast('Added to the calendar: ' + text);
    } else {
      var data = { item: text };
      if (start) data.due_datetime = localIso(start);
      else if (f.day > 0) data.due_date = ymd(day);
      if (alerts) data.description = alerts;
      sendAll(serviceCall(state, 'todo', 'add_item', cfg.todo, data).send);
      todos = todos.concat([{ uid: 'new-' + Date.now(), summary: text, due: start || (f.day > 0 ? day : null), dueHasTime: !!start, n: todos.length }]);
      renderTodos();
      setTimeout(refetchTodos, 800);
    }
    closeTodoSheet();
  }

  $('todo-add').onclick = openTodoSheet;
  $('todo-save').onclick = saveTodo;
  $('todo-cancel').onclick = closeTodoSheet;
  $('todo-input').onkeydown = function (ev) { if (ev.keyCode === 13) $('todo-input').blur(); };
  function pick(id, fn) {
    $(id).onclick = function (ev) { var b = ev.target.closest ? ev.target.closest('button') : null; if (b) { fn(b); renderForm(); } };
  }
  pick('todo-kind', function (b) { setKind(b.getAttribute('data-k')); });
  pick('todo-day', function (b) { f.day = +b.getAttribute('data-d'); });
  pick('todo-time', function (b) { var v = b.getAttribute('data-t'); f.time = v === 'null' ? null : +v; });
  pick('todo-dur', function (b) { f.dur = +b.getAttribute('data-u'); });
  pick('todo-a1', function (b) { f.a1 = b.getAttribute('data-a'); });
  pick('todo-a2', function (b) { f.a2 = b.getAttribute('data-a'); });
  // − / + move the time by one minute; hold to repeat (faster after a second, in 5-minute steps).
  function stepTime(d) { if (f.time !== null) { f.time = (f.time + 1440 + d) % 1440; renderForm(); } }
  function holdButton(id, dir) {
    var el = $(id);
    var rep = null;
    var start = 0;
    function stop() { clearTimeout(rep); rep = null; }
    function tick() {
      var held = Date.now() - start;
      stepTime(dir * (held > 1500 ? 5 : 1));
      rep = setTimeout(tick, held > 1500 ? 150 : 110);
    }
    function down(ev) { if (ev && ev.preventDefault) ev.preventDefault(); start = Date.now(); stepTime(dir); stop(); rep = setTimeout(tick, 450); }
    if (el.addEventListener) {
      el.addEventListener('touchstart', down, { passive: false });
      el.addEventListener('touchend', stop);
      el.addEventListener('touchcancel', stop);
      el.addEventListener('mousedown', down);
      el.addEventListener('mouseup', stop);
      el.addEventListener('mouseleave', stop);
    } else {
      el.onclick = function () { stepTime(dir); };
    }
  }
  holdButton('todo-tminus', -1);
  holdButton('todo-tplus', 1);

  $('todo-list').onclick = function (ev) {
    var row = ev.target.closest('.todo');
    if (!row || !state) return;
    var uid = row.getAttribute('data-uid');
    if (uid.indexOf('new-') === 0) return;
    sendAll(serviceCall(state, 'todo', 'update_item', cfg.todo, { item: uid, status: 'completed' }).send);
    todos = todos.filter(function (t) { return t.uid !== uid; });
    renderTodos();
    setTimeout(refetchTodos, 800);
  };

  if (!cfg.todo) { $('todo-box').style.display = 'none'; $('todo-add').style.display = 'none'; }
  setInterval(refetchTodos, 5 * 60000);

  return {
    onConnecting: function (s) { state = s; todoReady = false; },
    onUpdate: function (u, changed) {
      if (u.kind === 'entities') {
        if (cfg.todo && changed.has(cfg.todo) && todoReady) refetchTodos(); // list changed elsewhere (phone, HA)
        todoReady = true;
      } else if (u.kind === 'todo') {
        todos = u.items;
        renderTodos();
      }
    },
    onTick: function () { renderTodos(); }, // due times turn overdue as the minutes pass
    closeSheet: closeTodoSheet,
  };
}
