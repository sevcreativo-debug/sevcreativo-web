(() => {
  const nav = document.getElementById("nav");
  const fab = document.getElementById("fab");
  const hero = document.querySelector(".phero, .hero");
  const onScroll = () => {
    const y = window.scrollY;
    const dark = hero ? y > hero.offsetHeight - 90 : y > 10;
    nav.classList.toggle("scrolled", dark);
    nav.classList.toggle("solid", y > 10 && !dark);
    if (fab) fab.classList.toggle("show", y > 400);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const io = new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.style.transitionDelay = (i++ * 90) + "ms";
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
