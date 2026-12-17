// 목록 거르기
// - [data-filter="이름"] 버튼 묶음: [data-filter-target="이름"] 안의 [data-cat] 줄을 구분별로 거른다.
// - [data-filter-search="이름"] 검색창: 줄의 data-search(없으면 글자)에서 띄어 쓴 검색어를 모두 찾는다.
// - [data-filter-count="이름"], [data-filter-reset="이름"]: 결과 수와 조건 초기화.
// 자바스크립트가 없으면 버튼과 검색창은 숨겨진 채로 모든 줄이 보인다.
const state = new Map();
const targetOf = (name) => document.querySelector(`[data-filter-target="${name}"]`);
const normalize = (value) => value.toLowerCase().normalize("NFC");

function apply(name) {
  const target = targetOf(name);
  if (!target) return;
  const { cat = "", q = "" } = state.get(name) ?? {};
  const terms = normalize(q).trim().split(/\s+/).filter(Boolean);
  const rows = target.querySelectorAll("[data-cat]");
  let shown = 0;
  for (const row of rows) {
    const text = normalize(row.dataset.search ?? row.textContent);
    row.hidden = !((cat === "" || row.dataset.cat === cat) && terms.every((term) => text.includes(term)));
    if (!row.hidden) shown += 1;
  }
  for (const section of target.querySelectorAll("[data-group]")) {
    section.hidden = !section.querySelector("[data-cat]:not([hidden])");
  }
  const empty = target.querySelector("[data-empty]");
  if (empty) empty.hidden = shown > 0;
  const filtered = Boolean(cat || terms.length);
  for (const count of document.querySelectorAll(`[data-filter-count="${name}"]`)) {
    count.hidden = false;
    count.textContent = filtered ? `${shown}건 찾음 · 전체 ${rows.length}건` : `전체 ${rows.length}건`;
  }
  for (const button of document.querySelectorAll(`[data-filter-reset="${name}"]`)) button.hidden = !filtered;
}

function reset(name) {
  state.delete(name);
  for (const group of document.querySelectorAll(`[data-filter="${name}"]`)) {
    for (const button of group.querySelectorAll("button[data-value]")) {
      button.setAttribute("aria-pressed", String(button.dataset.value === ""));
    }
  }
  for (const form of document.querySelectorAll(`[data-filter-search="${name}"]`)) {
    const input = form.querySelector("input");
    if (input) input.value = "";
  }
  apply(name);
}

for (const group of document.querySelectorAll("[data-filter]")) {
  const name = group.dataset.filter;
  if (!targetOf(name)) continue;
  group.hidden = false;
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");
    if (!button) return;
    for (const b of group.querySelectorAll("button[data-value]")) b.setAttribute("aria-pressed", String(b === button));
    state.set(name, { ...state.get(name), cat: button.dataset.value });
    apply(name);
  });
}

for (const button of document.querySelectorAll("[data-filter-reset]")) {
  button.addEventListener("click", () => {
    const name = button.dataset.filterReset;
    reset(name);
    document.querySelector(`[data-filter-search="${name}"] input`)?.focus();
  });
}

// 숨겨진 연도로 이동하면 분류를 풀고 해당 연도를 보여 준다.
for (const link of document.querySelectorAll("[data-filter-jump]")) {
  link.addEventListener("click", () => {
    const section = document.getElementById(link.hash.slice(1));
    if (section?.hidden) reset(link.dataset.filterJump);
  });
}

for (const target of document.querySelectorAll("[data-filter-target]")) apply(target.dataset.filterTarget);

for (const form of document.querySelectorAll("[data-filter-search]")) {
  const name = form.dataset.filterSearch;
  const input = form.querySelector("input");
  if (!targetOf(name) || !input) continue;
  form.hidden = false;
  const run = () => {
    state.set(name, { ...state.get(name), q: input.value });
    apply(name);
  };
  input.addEventListener("input", run);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run();
  });
}
