(function () {
  if (App.user()) { location.replace("home.html"); return; }
  const $ = (id) => document.getElementById(id);
  $("star").innerHTML = App.starburst(24);
  $("archImg").src = HERO.loginArch; $("pillImg").src = HERO.loginPill;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spin = reduce ? null : gsap.to("#star svg", { rotation: 360, duration: 40, ease: "none", repeat: -1, transformOrigin: "50% 50%" });

  if (!reduce) {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".login__left .logo", { y: -20, opacity: 0, duration: .7 })
      .from("#tag", { x: -20, opacity: 0, duration: .6 }, "-=.3")
      .from("#title", { y: 40, opacity: 0, duration: .9 }, "-=.35")
      .from(["#sub", ".field", "#submit", ".demo"], { y: 24, opacity: 0, duration: .6, stagger: .09 }, "-=.5")
      .from("#arch", { clipPath: "inset(100% 0 0 0)", duration: 1.2, ease: "power4.inOut" }, 0.1)
      .from("#archImg", { scale: 1.35, duration: 1.6 }, 0.1)
      .from("#star", { scale: 0, rotation: -120, opacity: 0, duration: 1.2, ease: "back.out(1.4)" }, 0.6)
      .from("#pill", { x: -80, opacity: 0, duration: .9 }, 0.9)
      .from(".login__corner", { scaleX: 0, scaleY: 0, transformOrigin: "0 100%", duration: .8 }, 1)
      .from("#badge", { y: 24, opacity: 0, duration: .7 }, 1.2);
    gsap.to("#bgText", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    gsap.to("#arch", { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    gsap.to("#pill", { y: 10, duration: 3.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    document.addEventListener("mousemove", (e) => {
      const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      gsap.to("#star", { x: x * 40, y: y * 30, duration: 1, ease: "power2.out", overwrite: "auto" });
    });
  }
  $("bgText").textContent = "Sole Sole Sole Sole";

  const setErr = (f, m) => { const el = $(f); el.classList.toggle("bad", !!m); el.querySelector(".err").textContent = m || ""; };
  const shake = () => !reduce && gsap.fromTo("#form", { x: -10 }, { x: 0, duration: .7, ease: "elastic.out(1,.25)" });
  const valid = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  $("toggle").onclick = () => { const p = $("pw"); const show = p.type === "password"; p.type = show ? "text" : "password"; $("toggle").textContent = show ? "Hide" : "Show"; };
  $("fill").onclick = () => { $("email").value = "demo@sole.com"; $("pw").value = "sole123"; setErr("fEmail"); setErr("fPw"); $("formErr").textContent = ""; $("pw").focus(); };
  ["email", "pw"].forEach((id) => $(id).addEventListener("input", () => { setErr(id === "email" ? "fEmail" : "fPw"); $("formErr").textContent = ""; }));

  $("form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const email = $("email").value.trim(), pw = $("pw").value;
    let bad = false;
    if (!email) { setErr("fEmail", "Please enter your email."); bad = true; }
    else if (!valid(email)) { setErr("fEmail", "That email doesn't look right."); bad = true; } else setErr("fEmail");
    if (!pw) { setErr("fPw", "Please enter your password."); bad = true; }
    else if (pw.length < 6) { setErr("fPw", "Password must be at least 6 characters."); bad = true; } else setErr("fPw");
    if (bad) { $("formErr").textContent = "Check the highlighted fields."; shake(); return; }
    // Hardcoded demo: the demo account must use its password; any other valid email is accepted.
    if (email.toLowerCase() === "demo@sole.com" && pw !== "sole123") { $("formErr").textContent = "Wrong password for the demo account."; setErr("fPw", "Hint: sole123"); shake(); return; }

    App.login(email);
    $("submit").disabled = true; $("submit").textContent = "Signing in…";
    if (reduce) { location.href = "home.html"; return; }
    gsap.timeline({ onComplete: () => (location.href = "home.html") })
      .to("#curtain", { y: 0, duration: .8, ease: "power4.inOut" })
      .to("#curtain span", { opacity: 1, y: -6, duration: .4 }, "-=.2")
      .to({}, { duration: .35 });
  });
  gsap.set("#curtain", { y: "100%" });
})();
