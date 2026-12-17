// 모바일 메뉴 열고 닫기
const header = document.querySelector(".site-header");
const button = header?.querySelector(".menu-button");
button?.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  button.setAttribute("aria-expanded", String(open));
});
