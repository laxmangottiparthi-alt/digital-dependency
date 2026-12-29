/* ===== Storage helpers ===== */
const $ = id => document.getElementById(id);
const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('dd_' + key)) ?? fallback; }
  catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem('dd_' + key, JSON.stringify(value)); }
  catch { alert('Your browser blocked saving.'); }
};
// Local date as YYYY-MM-DD, n days ago
const day = (n = 0) => {
  const d = new Date(); d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* ===== Shared data ===== */
const HABITS = ['No phone during meals', 'No phone before sleeping', 'Spend time outdoors', 'Read a book', 'Study session without distractions'];
const week = [6, 5, 4, 3, 2, 1, 0].map(n => day(n));
const stored = load('time', {});
const isSample = Object.keys(stored).length === 0;
// Sample data is shown until the user saves a first entry
const times = isSample ? Object.fromEntries(week.map((d, i) => [d, [5.5, 4.8, 6, 4.2, 3.9, 5.1, 3.5][i]])) : stored;
const goal = load('goal', 4);
const habits = load('habits', {});

function stats() {
  const values = week.filter(d => d in times).map(d => times[d]);
  const total = values.reduce((a, b) => a + b, 0);
  const done = week.reduce((sum, d) => sum + (habits[d] || []).length, 0);
  return { days: values.length, total, avg: values.length ? total / values.length : 0,
    met: values.filter(v => v <= goal).length, done };
}
// Score: average of screen time, today's habits and (if taken) assessment
function wellness() {
  const s = stats(), quiz = load('quiz', null);
  const parts = [(habits[day()] || []).length / HABITS.length * 100];
  if (s.days) parts.push(Math.max(0, 100 - Math.max(0, s.avg - goal) * 20));
  if (quiz) parts.push(100 - quiz.score / 45 * 100);
  return Math.round(parts.reduce((a, b) => a + b) / parts.length);
}

/* ===== Navbar, footer, theme, reset ===== */
const links = [['index', 'Home'], ['about', 'About'], ['assessment', 'Assessment'], ['tracker', 'Tracker'], ['focus', 'Focus'], ['habits', 'Habits'], ['tips', 'Tips'], ['contact', 'Contact']];
const current = document.body.dataset.page;
$('nav').innerHTML = `<nav class="navbar navbar-expand-lg" data-bs-theme="dark"><div class="container">
  <a class="navbar-brand fw-bold" href="index.html"><i class="bi bi-phone-flip"></i> Digital Dependency</a>
  <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#menu" aria-label="Menu"><span class="navbar-toggler-icon"></span></button>
  <div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto">
  ${links.map(([p, t]) => `<li class="nav-item"><a class="nav-link ${p === current ? 'active' : ''}" href="${p}.html">${t}</a></li>`).join('')}
  </ul><button class="btn btn-sm btn-outline-light ms-lg-2" id="theme">Dark / light</button></div></div></nav>`;
$('footer').innerHTML = `<div class="container py-4 text-center"><p>Take Control of Your Digital Life.</p>
  <button class="btn btn-sm btn-outline-light" id="wipe">Reset my data</button></div>`;
const setTheme = t => document.documentElement.dataset.bsTheme = t;
setTheme(load('theme', 'light'));
$('theme').onclick = () => {
  const t = document.documentElement.dataset.bsTheme === 'dark' ? 'light' : 'dark';
  setTheme(t); save('theme', t);
};
$('wipe').onclick = () => {
  if (!confirm('Delete all your saved data?')) return;
  Object.keys(localStorage).filter(k => k.startsWith('dd_')).forEach(k => localStorage.removeItem(k));
  location.reload();
};

/* ===== Weekly report (Home and Tracker) ===== */
function showReport() {
  if (!$('report')) return;
  const s = stats();
  $('report').innerHTML = `<p>${isSample ? '<span class="badge text-bg-warning">Sample screen time</span>' : ''}</p>
    <p class="mb-1">Total screen time: <b>${s.total.toFixed(1)} h</b> over ${s.days} day(s)</p>
    <p class="mb-1">Daily average: <b>${s.avg.toFixed(1)} h</b></p>
    <p class="mb-1">Days within your ${goal} h goal: <b>${s.met} of ${s.days}</b></p>
    <p class="mb-0">Habits completed in the last 7 days: <b>${s.done} of ${HABITS.length * 7}</b></p>`;
}
showReport();

/* ===== Home ===== */
if (current === 'index') {
  const quotes = ['Your attention is yours to spend.', 'Small breaks build big focus.', 'Look up: life is happening.', 'Rest is not the same as scrolling.', 'One mindful choice at a time.', 'Put the phone down, pick a goal up.', 'Progress matters more than perfection.'];
  $('quote').textContent = quotes[new Date().getDate() % quotes.length];
  $('score').textContent = wellness();
  $('ring').style.setProperty('--p', wellness());
  if (isSample) $('sampleNote').textContent = 'Includes sample screen time';
}

/* ===== Assessment ===== */
if (current === 'assessment') {
  const questions = ['I check my phone soon after waking.', 'I use my phone longer than I planned.', 'I feel restless without my phone.', 'I check notifications while studying.', 'I use screens late at night.', 'I lose sleep because of screens.', 'I use my phone during meals.', 'I scroll to escape stress or boredom.', 'I have tried to cut down and failed.', 'My schoolwork suffers because of screens.', 'I skip offline hobbies to stay online.', 'People complain about my screen use.', 'I compare myself with others online.', 'I fear missing out when offline.', 'I keep gaming or scrolling despite problems.'];
  const options = ['Never', 'Sometimes', 'Often', 'Always'];
  $('questions').innerHTML = questions.map((q, i) => `<fieldset class="card p-3 mb-2"><legend class="fs-6 fw-semibold">${i + 1}. ${q}</legend><div>
    ${options.map((o, v) => `<label class="me-3"><input type="radio" name="q${i}" value="${v}"> ${o}</label>`).join('')}</div></fieldset>`).join('');
  const showResult = ({ score }) => {
    const [level, colour, tip] = score <= 15 ? ['Low', 'success', 'Keep your phone-free routines going.']
      : score <= 30 ? ['Moderate', 'warning', 'Set a daily goal, mute extra alerts and keep the hour before bed screen-free.']
      : ['High', 'danger', 'Start with one small change, such as charging your phone outside the bedroom. Consider talking to a counsellor or trusted adult.'];
    $('result').classList.remove('d-none');
    $('result').innerHTML = `<h2>${level} dependency <span class="badge text-bg-${colour}">${score} / 45</span></h2><p>${tip}</p><small>This is an awareness tool, not a clinical diagnosis.</small>`;
  };
  $('quiz').onchange = () => $('quizBar').style.width = document.querySelectorAll('#quiz input:checked').length / 15 * 100 + '%';
  $('quiz').onsubmit = e => {
    e.preventDefault();
    const answers = [...document.querySelectorAll('#quiz input:checked')];
    if (answers.length < 15) return $('quizError').textContent = `Answer all questions. ${15 - answers.length} left.`;
    $('quizError').textContent = '';
    const result = { score: answers.reduce((sum, a) => sum + Number(a.value), 0), date: day() };
    save('quiz', result); showResult(result); $('result').scrollIntoView({ behavior: 'smooth' });
  };
  if (load('quiz', null)) showResult(load('quiz'));
}

/* ===== Screen time tracker ===== */
if (current === 'tracker') {
  $('date').value = $('date').max = day();
  $('goal').value = goal;
  if (isSample) $('sampleNote').textContent = 'Showing sample data. It disappears when you save your first entry.';
  const t = times[day()];
  $('today').textContent = t === undefined ? 'No entry for today yet.' : `Today: ${t} h of your ${goal} h goal (${t <= goal ? 'within goal' : 'over goal'}).`;
  $('goalBar').style.width = Math.min(100, (t || 0) / goal * 100) + '%';
  $('timeForm').onsubmit = e => {
    e.preventDefault();
    e.target.classList.add('was-validated');
    if (!e.target.checkValidity()) return;
    stored[$('date').value] = Number($('hours').value);
    save('time', stored); save('goal', Number($('goal').value));
    location.reload();
  };
  if (window.Chart) new Chart($('chart'), {
    data: { labels: week.map(d => d.slice(5)), datasets: [
      { type: 'bar', label: 'Hours', data: week.map(d => times[d] ?? null), backgroundColor: '#7437d8' },
      { type: 'line', label: 'Goal', data: week.map(() => goal), borderColor: '#2456e6' }] },
    options: { scales: { y: { beginAtZero: true } } }
  });
}

/* ===== Focus (Pomodoro) ===== */
if (current === 'focus') {
  let minutes = 25, left = 25 * 60, end = 0, tick = null;
  const cheers = ['One task at a time.', 'You are doing well. Stay with it.', 'Your future self says thanks.'];
  const draw = () => $('timer').textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  const stop = () => { clearInterval(tick); tick = null; };
  const reset = () => { stop(); left = minutes * 60; draw(); $('message').textContent = 'Ready when you are.'; };
  document.querySelectorAll('.mode').forEach(b => b.onclick = () => { minutes = Number(b.dataset.min); reset(); });
  $('reset').onclick = reset;
  $('pause').onclick = () => { if (tick) { stop(); $('message').textContent = 'Paused. Press Start to continue.'; } };
  $('start').onclick = () => {
    if (tick || !left) return;
    end = Date.now() + left * 1000; // clock-based, so background tabs stay accurate
    $('message').textContent = cheers[Math.floor(Math.random() * cheers.length)];
    tick = setInterval(() => {
      left = Math.max(0, Math.round((end - Date.now()) / 1000)); draw();
      if (!left) { stop(); $('message').textContent = 'Session complete. Take a short break!'; }
    }, 250);
  };
}

/* ===== Habits ===== */
if (current === 'habits') {
  const draw = () => {
    const done = habits[day()] || [];
    $('habits').innerHTML = HABITS.map((h, i) => `<label class="list-group-item py-3"><input class="form-check-input me-2" type="checkbox" value="${i}" ${done.includes(i) ? 'checked' : ''}> ${h}</label>`).join('');
    $('habitBar').style.width = done.length / HABITS.length * 100 + '%';
  };
  $('habits').onchange = () => {
    habits[day()] = [...document.querySelectorAll('#habits input:checked')].map(c => Number(c.value));
    save('habits', habits); draw();
  };
  draw();
}

/* ===== Contact ===== */
if (current === 'contact') {
  $('contactForm').onsubmit = e => {
    e.preventDefault();
    const form = e.target;
    ['name', 'msg'].forEach(id => $(id).value = $(id).value.trim());
    form.classList.add('was-validated');
    if (!form.checkValidity()) return;
    save('feedback', [...load('feedback', []), { name: $('name').value, email: $('email').value, message: $('msg').value, date: day() }]);
    form.reset(); form.classList.remove('was-validated');
    $('sent').textContent = 'Feedback saved on this device.';
  };
}
