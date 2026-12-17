(() => {
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeIcons = themeToggle ? [...themeToggle.querySelectorAll("[data-theme-icon]")] : [];
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = theme => {
    const activeTheme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = activeTheme;
    themeIcons.forEach(icon => {
      icon.hidden = icon.dataset.themeIcon !== (activeTheme === "dark" ? "sun" : "moon");
    });
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(activeTheme === "light"));
    if (themeColorMeta) themeColorMeta.content = activeTheme === "light" ? "#f4f5f7" : "#0a0a0a";
  };
  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("portfolio-theme");
  } catch (error) {
    console.warn("Portfolio theme preference could not be loaded:", error);
  }
  applyTheme(savedTheme === "light" ? "light" : "dark");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(nextTheme);
      try {
        window.localStorage.setItem("portfolio-theme", nextTheme);
      } catch (error) {
        console.error("Portfolio theme preference could not be saved:", error);
      }
    });
  }

  const contactFormEndpoint = "https://script.google.com/macros/s/AKfycbyrs93N2Q2R7cIKF68dlLpqSkB8pAqtr-yINgXu0u9aglzuVXFqlGtuG8j3VrOCykZe/exec";
  const submitContactForm = async (form, button, label, status, onSuccess) => {
    if (button.disabled) return;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();
    button.disabled = true;
    label.textContent = "Sending...";
    status.hidden = true;
    status.classList.remove("is-error");

    try {
      const response = await fetch(contactFormEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name, email, message })
      });
      if (!response.ok) throw new Error(`Contact form request failed with status ${response.status}.`);
      form.reset();
      status.textContent = "Message sent! I'll get back to you soon.";
      status.setAttribute("role", "status");
      status.hidden = false;
      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Contact form submission failed:", error);
      status.textContent = "Your message couldn't be sent. Please try again.";
      status.setAttribute("role", "alert");
      status.classList.add("is-error");
      status.hidden = false;
    } finally {
      button.disabled = false;
      label.textContent = button.dataset.defaultLabel || "Send Message";
    }
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startPreloader = () => {
    const preloader = document.getElementById("preloader");
    const preloaderPercent = document.getElementById("preloaderPercent");
    const preloaderFill = document.getElementById("preloaderFill");
    const preloaderMeter = document.getElementById("preloaderMeter");
    if (!preloader || !preloaderPercent || !preloaderFill || !preloaderMeter) return;

    document.documentElement.classList.add("is-loading");
    document.body.classList.add("loading");
    const progressDuration = 4500;
    const startedAt = performance.now();
    const setProgress = value => {
      const percent = value >= 1 ? 100 : Math.max(0, Math.min(99, Math.floor(value * 100)));
      preloaderPercent.textContent = `${String(percent).padStart(2, "0")}%`;
      preloaderFill.style.width = `${value * 100}%`;
      preloaderMeter.setAttribute("aria-valuenow", String(percent));
    };
    const beginCurtain = () => {
      document.documentElement.classList.add("is-intro-ready");
      document.documentElement.classList.remove("is-loading");
      document.body.classList.remove("loading");
      preloader.setAttribute("aria-busy", "false");
      const finishCurtain = event => {
        if (event.target !== preloader || event.propertyName !== "transform") return;
        preloader.classList.add("is-hidden");
        preloader.removeEventListener("transitionend", finishCurtain);
      };
      preloader.addEventListener("transitionend", finishCurtain);
      preloader.classList.add("preloader-hide");
    };
    const updateProgress = () => {
      const elapsed = performance.now() - startedAt;
      const progress = Math.min(elapsed / progressDuration, 1);
      setProgress(progress);

      if (elapsed < progressDuration) {
        window.requestAnimationFrame(updateProgress);
      } else {
        window.setTimeout(beginCurtain, 500);
      }
    };

    window.requestAnimationFrame(updateProgress);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startPreloader, { once: true });
  } else {
    startPreloader();
  }

  const progressBar = document.getElementById("progressBar");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const sections = [...document.querySelectorAll("main section[id], footer[id]")];
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primaryNav");
  let scrollQueued = false;
  const updateScrollState = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
    const marker = window.scrollY + window.innerHeight * 0.35;
    let activeId = "home";
    for (const section of sections) {
      if (section.offsetTop <= marker) activeId = section.id;
    }
    navLinks.forEach(link => {
      const active = link.getAttribute("href") === `#${activeId}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateScrollState);
      scrollQueued = true;
    }
  }, { passive: true });
  window.addEventListener("resize", updateScrollState);
  updateScrollState();

  if (menuToggle && nav) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") !== "true";
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
    });
    navLinks.forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const helloCanvas = document.getElementById("helloCanvas");
  const gamePanel = document.getElementById("helloGame");
  const gameButton = document.getElementById("gameButton");
  const gameStatus = document.getElementById("gameStatus");
  const gameHint = document.getElementById("gameHint");
  const gameAnnouncement = document.getElementById("gameAnnouncement");
  if (helloCanvas && gamePanel && gameButton && gameStatus && gameHint && gameAnnouncement) {
    const context = helloCanvas.getContext("2d");
    const pixelFont = {
      H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
      E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
      L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
      O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
      W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
      R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
      D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"]
    };
    const message = "HELLO WORLD";
    let width = 0;
    let height = 0;
    let cellSize = 4;
    let bricks = [];
    let remainingBricks = 0;
    let paddle = { x: 0, y: 0, width: 70, height: 4 };
    let ball = null;
    let pointerX = null;
    let gameState = "ready";
    let animationFrame = 0;
    let previousFrame = 0;

    const createBricks = clearedBricks => {
      const pixels = [];
      let column = 0;
      for (const character of message) {
        if (character === " ") {
          column += 4;
          continue;
        }
        const bitmap = pixelFont[character];
        bitmap.forEach((row, rowIndex) => {
          [...row].forEach((pixel, columnIndex) => {
            if (pixel === "1") {
              const key = `${rowIndex}:${column + columnIndex}`;
              pixels.push({ row: rowIndex, column: column + columnIndex, alive: !clearedBricks.has(key) });
            }
          });
        });
        column += 6;
      }

      const columns = column - 1;
      cellSize = Math.max(2.6, Math.min(12, (width - 40) / columns, (height * 0.38) / 7));
      const gap = Math.max(0.7, cellSize * 0.2);
      const brickSize = cellSize - gap;
      const left = (width - columns * cellSize + gap) / 2;
      const top = Math.max(38, height * 0.18);
      return pixels.map(pixel => ({
        ...pixel,
        x: left + pixel.column * cellSize,
        y: top + pixel.row * cellSize,
        size: brickSize
      }));
    };

    const drawScene = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#fff";
      bricks.forEach(brick => {
        if (brick.alive) context.fillRect(brick.x, brick.y, brick.size, brick.size);
      });

      if (gameState === "playing") {
        context.fillRect(paddle.x - paddle.width / 2, paddle.y, paddle.width, paddle.height);
        if (ball) {
          context.beginPath();
          context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          context.fill();
        }
      }
    };

    const resizeCanvas = () => {
      const clearedBricks = new Set(bricks.filter(brick => !brick.alive).map(brick => `${brick.row}:${brick.column}`));
      const rect = helloCanvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      helloCanvas.width = Math.round(width * pixelRatio);
      helloCanvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      bricks = createBricks(clearedBricks);
      remainingBricks = bricks.reduce((count, brick) => count + Number(brick.alive), 0);
      paddle.width = Math.min(90, Math.max(58, width * 0.14));
      paddle.y = height - 29;
      paddle.x = Math.max(paddle.width / 2, Math.min(width - paddle.width / 2, paddle.x || width / 2));
      if (ball) {
        ball.x = Math.max(ball.radius, Math.min(width - ball.radius, ball.x));
        ball.y = Math.min(paddle.y - ball.radius, ball.y);
      }
      drawScene();
    };

    const setGameStatus = (text, announcement) => {
      gameStatus.textContent = text;
      if (announcement) gameAnnouncement.textContent = announcement;
    };

    const finishGame = won => {
      gameState = won ? "won" : "lost";
      gamePanel.classList.remove("is-playing");
      gameButton.hidden = false;
      gameButton.querySelector("span").textContent = won ? "REPLAY" : "RETRY";
      gameHint.textContent = won ? "NICE WORK · PLAY AGAIN?" : "KEEP THE BALL IN PLAY";
      setGameStatus(won ? "ALL PIXELS CLEARED" : "BALL OUT OF PLAY", won ? "You win. All HELLO WORLD bricks cleared. Replay is available." : "Game over. You can retry.");
      drawScene();
    };

    const updatePointer = event => {
      const rect = helloCanvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      if (gameState === "playing") {
        paddle.x = Math.max(paddle.width / 2, Math.min(width - paddle.width / 2, pointerX));
        drawScene();
      }
    };

    const updateGame = timestamp => {
      if (gameState !== "playing" || !ball) return;
      const frameScale = previousFrame ? Math.min((timestamp - previousFrame) / 16.67, 2) : 1;
      previousFrame = timestamp;
      const previousY = ball.y;
      ball.x += ball.vx * frameScale;
      ball.y += ball.vy * frameScale;

      if (ball.x - ball.radius < 0) {
        ball.x = ball.radius;
        ball.vx = Math.abs(ball.vx);
      } else if (ball.x + ball.radius > width) {
        ball.x = width - ball.radius;
        ball.vx = -Math.abs(ball.vx);
      }
      if (ball.y - ball.radius < 0) {
        ball.y = ball.radius;
        ball.vy = Math.abs(ball.vy);
      }

      const paddleLeft = paddle.x - paddle.width / 2;
      if (ball.vy > 0 && previousY + ball.radius <= paddle.y + paddle.height && ball.y + ball.radius >= paddle.y &&
          ball.x >= paddleLeft - ball.radius && ball.x <= paddleLeft + paddle.width + ball.radius) {
        const hitOffset = (ball.x - paddle.x) / (paddle.width / 2);
        ball.y = paddle.y - ball.radius;
        ball.vx = hitOffset * 3.8;
        ball.vy = -Math.max(2.4, Math.sqrt(23 - ball.vx * ball.vx));
      }

      for (const brick of bricks) {
        if (!brick.alive) continue;
        const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.size));
        const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.size));
        const deltaX = ball.x - closestX;
        const deltaY = ball.y - closestY;
        if (deltaX * deltaX + deltaY * deltaY <= ball.radius * ball.radius) {
          brick.alive = false;
          remainingBricks -= 1;
          const brickCenterX = brick.x + brick.size / 2;
          const brickCenterY = brick.y + brick.size / 2;
          const overlapX = ball.radius + brick.size / 2 - Math.abs(ball.x - brickCenterX);
          const overlapY = ball.radius + brick.size / 2 - Math.abs(ball.y - brickCenterY);
          if (overlapX < overlapY) ball.vx *= -1;
          else ball.vy *= -1;
          setGameStatus(`PIXELS LEFT · ${remainingBricks}`);
          if (remainingBricks === 0) {
            finishGame(true);
            return;
          }
          break;
        }
      }

      if (ball.y - ball.radius > height) {
        finishGame(false);
        return;
      }
      drawScene();
      animationFrame = window.requestAnimationFrame(updateGame);
    };

    const startGame = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      bricks = createBricks(new Set());
      remainingBricks = bricks.length;
      pointerX = null;
      paddle.x = width / 2;
      paddle.y = height - 29;
      const speed = Math.max(2.4, Math.min(3.8, width * 0.0038));
      ball = { x: paddle.x, y: paddle.y - 7, radius: Math.max(3, Math.min(5, cellSize * 0.45)), vx: speed * 0.25, vy: -speed };
      gameState = "playing";
      previousFrame = 0;
      gamePanel.classList.add("is-playing");
      gameButton.hidden = true;
      gameHint.textContent = "MOVE TO STEER THE PADDLE";
      setGameStatus(`PIXELS LEFT · ${remainingBricks}`, "Game started. Move the pointer or touch to steer the paddle.");
      drawScene();
      animationFrame = window.requestAnimationFrame(updateGame);
    };

    gamePanel.addEventListener("pointermove", updatePointer);
    gamePanel.addEventListener("pointerdown", event => {
      if (gameState === "playing") updatePointer(event);
    });
    gameButton.addEventListener("click", startGame);
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    setGameStatus(`HELLO WORLD · ${remainingBricks} PIXELS`);
  }

  const copyButton = document.getElementById("copyEmail");
  const copyTooltip = document.getElementById("copyTooltip");
  if (copyButton && copyTooltip) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(copyButton.dataset.copyText);
        copyTooltip.textContent = "Copied!";
        copyButton.setAttribute("aria-label", "Email address copied");
      } catch (error) {
        copyTooltip.textContent = "Copy unavailable — use the email link";
        copyButton.setAttribute("aria-label", "Copy unavailable");
      }
      copyTooltip.classList.add("is-visible");
      window.setTimeout(() => {
        copyTooltip.classList.remove("is-visible");
        copyTooltip.textContent = "";
        copyButton.setAttribute("aria-label", "Copy email address");
      }, 2000);
    });
  }

  const demoModal = document.getElementById("demoModal");
  const demoContent = document.getElementById("demoContent");
  if (demoModal && demoContent) {
    const demoShell = demoModal.querySelector(".demo-shell");
    const templateIds = {
      habit: "habitDemoTemplate",
      budget: "budgetDemoTemplate",
      mind: "mindDemoTemplate"
    };
    let activeTrigger = null;
    let cleanupActiveDemo = null;
    let closeTimer = 0;

    const initializeHabitDemo = () => {
      const habits = [
        { name: "Code 1 Hour", done: true },
        { name: "Read 20 Pages", done: false },
        { name: "Workout", done: true },
        { name: "SQL Practice", done: false }
      ];
      const list = demoContent.querySelector("[data-habit-list]");
      const dateLabel = demoContent.querySelector("[data-habit-date]");
      const completionLabel = demoContent.querySelector("[data-habit-completion]");
      const totalLabel = demoContent.querySelector("[data-habit-total]");
      const streakLabel = demoContent.querySelector("[data-habit-streak]");
      const calendar = demoContent.querySelector("[data-habit-calendar]");
      const chart = demoContent.querySelector("[data-week-chart]");
      const habitForm = demoContent.querySelector("[data-habit-form]");
      let nextHabitId = 0;
      const today = new Date();

      dateLabel.textContent = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(today);

      const getCompletion = () => {
        const done = habits.filter(habit => habit.done).length;
        return { done, percent: habits.length ? Math.round((done / habits.length) * 100) : 0 };
      };

      const renderHabits = () => {
        list.replaceChildren();
        habits.forEach(habit => {
          const row = document.createElement("div");
          row.className = "habit-row";
          row.classList.toggle("is-done", habit.done);
          const checkbox = document.createElement("input");
          checkbox.className = "habit-check";
          checkbox.type = "checkbox";
          checkbox.id = `demo-habit-${nextHabitId++}`;
          checkbox.checked = habit.done;
          checkbox.setAttribute("aria-label", `Mark ${habit.name} complete`);
          const label = document.createElement("label");
          label.htmlFor = checkbox.id;
          label.textContent = habit.name;
          const note = document.createElement("small");
          note.textContent = "DAILY";
          checkbox.addEventListener("change", () => {
            habit.done = checkbox.checked;
            row.classList.toggle("is-done", habit.done);
            renderProgress();
          });
          row.append(checkbox, label, note);
          list.append(row);
        });
      };

      const renderProgress = () => {
        const { done, percent } = getCompletion();
        completionLabel.textContent = `${percent}%`;
        totalLabel.textContent = `${done} / ${habits.length}`;
        streakLabel.textContent = String(done > 0 ? 7 : 6);

        calendar.replaceChildren();
        for (let offset = 29; offset >= 0; offset -= 1) {
          const date = new Date(today);
          date.setDate(today.getDate() - offset);
          const day = document.createElement("span");
          const isToday = offset === 0;
          const completed = isToday ? done > 0 : (offset * 7 + 3) % 5 !== 0;
          day.className = "habit-day";
          day.classList.toggle("is-today", isToday);
          day.classList.toggle("is-done", completed);
          day.textContent = String(date.getDate());
          day.title = `${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date)}${completed ? " · completed" : ""}`;
          calendar.append(day);
        }

        chart.replaceChildren();
        const history = [42, 68, 54, 80, 63, 91];
        const weekNames = [];
        for (let offset = 6; offset >= 0; offset -= 1) {
          const date = new Date(today);
          date.setDate(today.getDate() - offset);
          weekNames.push(new Intl.DateTimeFormat("en", { weekday: "short" }).format(date));
        }
        weekNames.forEach((dayName, index) => {
          const value = index === 6 ? percent : history[index];
          const bar = document.createElement("div");
          bar.className = "habit-bar";
          bar.classList.toggle("is-today", index === 6);
          bar.setAttribute("aria-label", `${dayName}: ${value}% completion`);
          const fill = document.createElement("span");
          fill.style.height = `${Math.max(value, 4)}%`;
          const label = document.createElement("small");
          label.textContent = dayName;
          bar.append(fill, label);
          chart.append(bar);
        });
      };

      habitForm.addEventListener("submit", event => {
        event.preventDefault();
        const input = habitForm.elements.namedItem("habit");
        const name = input.value.trim();
        if (!name) {
          input.focus();
          return;
        }
        habits.push({ name, done: false });
        habitForm.reset();
        renderHabits();
        renderProgress();
        input.focus();
      });

      renderHabits();
      renderProgress();
    };

    const initializeBudgetDemo = () => {
      const categories = ["Food", "Travel", "Tech", "Bills", "Freelance"];
      let nextTransactionId = 8;
      const transactions = [
        { id: 1, title: "Monthly salary", amount: 92000, type: "income", category: "Freelance", date: "Today" },
        { id: 2, title: "Product design project", amount: 28000, type: "income", category: "Freelance", date: "Yesterday" },
        { id: 3, title: "Weekly groceries", amount: 3850, type: "expense", category: "Food", date: "Today" },
        { id: 4, title: "Metro & cab", amount: 1760, type: "expense", category: "Travel", date: "Yesterday" },
        { id: 5, title: "Cloud tools", amount: 2499, type: "expense", category: "Tech", date: "Dec 14" },
        { id: 6, title: "Electricity bill", amount: 2180, type: "expense", category: "Bills", date: "Dec 12" },
        { id: 7, title: "Dinner with friends", amount: 1450, type: "expense", category: "Food", date: "Dec 11" }
      ];
      const balanceLabel = demoContent.querySelector("[data-budget-balance]");
      const incomeLabel = demoContent.querySelector("[data-budget-income]");
      const expensesLabel = demoContent.querySelector("[data-budget-expenses]");
      const savingsLabel = demoContent.querySelector("[data-budget-savings]");
      const breakdown = demoContent.querySelector("[data-category-breakdown]");
      const transactionList = demoContent.querySelector("[data-transaction-list]");
      const transactionCount = demoContent.querySelector("[data-transaction-count]");
      const transactionForm = demoContent.querySelector("[data-budget-form]");
      const formatCurrency = amount => new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
      }).format(amount);

      const renderBudget = () => {
        const income = transactions.reduce((sum, item) => sum + (item.type === "income" ? item.amount : 0), 0);
        const expenses = transactions.reduce((sum, item) => sum + (item.type === "expense" ? item.amount : 0), 0);
        balanceLabel.textContent = formatCurrency(income - expenses);
        incomeLabel.textContent = formatCurrency(income);
        expensesLabel.textContent = formatCurrency(expenses);
        savingsLabel.textContent = `${income ? Math.round(((income - expenses) / income) * 100) : 0}%`;
        transactionCount.textContent = `${transactions.length} ITEMS`;

        breakdown.replaceChildren();
        categories.forEach(category => {
          const amount = transactions.reduce((sum, item) => sum + (item.type === "expense" && item.category === category ? item.amount : 0), 0);
          const percent = expenses ? Math.round((amount / expenses) * 100) : 0;
          const line = document.createElement("div");
          line.className = "category-line";
          const name = document.createElement("span");
          name.textContent = category;
          const track = document.createElement("div");
          track.className = "category-track";
          const fill = document.createElement("i");
          fill.style.width = `${percent}%`;
          track.append(fill);
          const value = document.createElement("strong");
          value.textContent = formatCurrency(amount);
          line.append(name, track, value);
          breakdown.append(line);
        });

        transactionList.replaceChildren();
        if (transactions.length === 0) {
          const empty = document.createElement("p");
          empty.className = "transaction-empty";
          empty.textContent = "No transactions yet. Add one to get started.";
          transactionList.append(empty);
          return;
        }

        transactions.forEach(item => {
          const row = document.createElement("div");
          row.className = "transaction-row";
          const icon = document.createElement("span");
          icon.className = "transaction-icon";
          icon.textContent = item.type === "income" ? "↙" : "↗";
          icon.setAttribute("aria-hidden", "true");
          const detail = document.createElement("span");
          detail.className = "transaction-detail";
          const title = document.createElement("strong");
          title.textContent = item.title;
          const meta = document.createElement("small");
          meta.textContent = `${item.category} · ${item.date}`;
          detail.append(title, meta);
          const amount = document.createElement("span");
          amount.className = `transaction-amount${item.type === "income" ? " is-income" : ""}`;
          amount.textContent = `${item.type === "income" ? "+" : "−"}${formatCurrency(item.amount)}`;
          const remove = document.createElement("button");
          remove.className = "transaction-delete";
          remove.type = "button";
          remove.dataset.transactionId = String(item.id);
          remove.setAttribute("aria-label", `Delete ${item.title}`);
          remove.textContent = "×";
          row.append(icon, detail, amount, remove);
          transactionList.append(row);
        });
      };

      transactionForm.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(transactionForm);
        const title = String(data.get("title") || "").trim();
        const amount = Number(data.get("amount"));
        if (!title || !Number.isFinite(amount) || amount <= 0) return;
        transactions.unshift({
          id: nextTransactionId++,
          title,
          amount,
          type: String(data.get("type")),
          category: String(data.get("category")),
          date: "Today"
        });
        transactionForm.reset();
        renderBudget();
        transactionForm.elements.namedItem("title").focus();
      });

      transactionList.addEventListener("click", event => {
        const remove = event.target.closest(".transaction-delete");
        if (!remove) return;
        const transactionId = Number(remove.dataset.transactionId);
        const index = transactions.findIndex(item => item.id === transactionId);
        if (index >= 0) {
          transactions.splice(index, 1);
          renderBudget();
        }
      });

      renderBudget();
    };

    const initializeMindDemo = () => {
      const mindHero = demoContent.querySelector(".mind-demo-hero");
      const mindCanvas = demoContent.querySelector("[data-mind-canvas]");
      const context = mindCanvas.getContext("2d");
      const typewriter = demoContent.querySelector("[data-typewriter]");
      const counters = [...demoContent.querySelectorAll("[data-count]")];
      const contactForm = demoContent.querySelector("[data-mind-form]");
      const confirmation = demoContent.querySelector("[data-mind-confirmation]");
      const codeSample = [
        "const idea = \"what's next\";",
        "",
        "async function build(idea) {",
        "  const signal = await imagine(idea);",
        "  return ship(signal);",
        "}"
      ].join("\n");
      let mindFrame = 0;
      let countFrame = 0;
      let typeTimer = 0;
      let particles = [];
      let canvasWidth = 0;
      let canvasHeight = 0;
      let pointer = { x: -1000, y: -1000 };

      const resizeCanvas = () => {
        const rect = mindHero.getBoundingClientRect();
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvasWidth = rect.width;
        canvasHeight = rect.height;
        mindCanvas.width = Math.round(canvasWidth * ratio);
        mindCanvas.height = Math.round(canvasHeight * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        particles = [];
        for (let y = 24; y < canvasHeight; y += 58) {
          for (let x = 20; x < canvasWidth; x += 64) {
            particles.push({ x: x + (Math.random() - .5) * 18, y: y + (Math.random() - .5) * 18, phase: Math.random() * Math.PI * 2 });
          }
        }
        drawParticles();
      };

      const drawParticles = () => {
        context.clearRect(0, 0, canvasWidth, canvasHeight);
        particles.forEach((particle, index) => {
          const influence = Math.max(0, 1 - Math.hypot(pointer.x - particle.x, pointer.y - particle.y) / 190);
          for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
            const next = particles[nextIndex];
            const distance = Math.hypot(particle.x - next.x, particle.y - next.y);
            if (distance < 94) {
              const pointerBoost = influence + Math.max(0, 1 - Math.hypot(pointer.x - next.x, pointer.y - next.y) / 190);
              context.beginPath();
              context.moveTo(particle.x, particle.y);
              context.lineTo(next.x, next.y);
              context.strokeStyle = `rgba(190,205,190,${.045 + pointerBoost * .15})`;
              context.lineWidth = .7;
              context.stroke();
            }
          }
          const pulse = .5 + Math.sin(performance.now() * .001 + particle.phase) * .5;
          context.beginPath();
          context.arc(particle.x, particle.y, 1 + influence * 2, 0, Math.PI * 2);
          context.fillStyle = `rgba(224,233,220,${.18 + pulse * .16 + influence * .55})`;
          context.fill();
        });
      };
      const animateParticles = () => {
        drawParticles();
        mindFrame = window.requestAnimationFrame(animateParticles);
      };

      const updatePointer = event => {
        const rect = mindHero.getBoundingClientRect();
        pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        if (reduceMotion) drawParticles();
      };
      const clearPointer = () => {
        pointer = { x: -1000, y: -1000 };
        if (reduceMotion) drawParticles();
      };

      resizeCanvas();
      mindHero.addEventListener("pointermove", updatePointer);
      mindHero.addEventListener("pointerleave", clearPointer);
      window.addEventListener("resize", resizeCanvas);
      if (reduceMotion) {
        counters.forEach(counter => { counter.textContent = counter.dataset.count; });
        typewriter.textContent = codeSample;
      } else {
        mindFrame = window.requestAnimationFrame(animateParticles);
        const start = performance.now();
        const animateCounters = timestamp => {
          const progress = Math.min((timestamp - start) / 1200, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counters.forEach(counter => {
            counter.textContent = String(Math.round(Number(counter.dataset.count) * eased));
          });
          if (progress < 1) countFrame = window.requestAnimationFrame(animateCounters);
        };
        countFrame = window.requestAnimationFrame(animateCounters);
        let character = 0;
        const typeNext = () => {
          character += 1;
          typewriter.textContent = codeSample.slice(0, character);
          if (character < codeSample.length) typeTimer = window.setTimeout(typeNext, 28);
        };
        typeNext();
      }

      demoContent.querySelectorAll("[data-scroll-contact]").forEach(button => {
        button.addEventListener("click", () => {
          demoContent.querySelector("#mindContact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        });
      });
      contactForm.addEventListener("submit", event => {
        event.preventDefault();
        contactForm.reset();
        confirmation.textContent = "Thanks! Your project idea is ready.";
        confirmation.hidden = false;
      });

      return () => {
        if (mindFrame) window.cancelAnimationFrame(mindFrame);
        if (countFrame) window.cancelAnimationFrame(countFrame);
        if (typeTimer) window.clearTimeout(typeTimer);
        mindHero.removeEventListener("pointermove", updatePointer);
        mindHero.removeEventListener("pointerleave", clearPointer);
        window.removeEventListener("resize", resizeCanvas);
      };
    };

    const closeDemo = () => {
      if (!demoModal.classList.contains("is-open")) return;
      demoModal.classList.remove("is-open");
      demoModal.setAttribute("aria-hidden", "true");
      demoModal.setAttribute("inert", "");
      document.documentElement.classList.remove("demo-modal-open");
      document.body.classList.remove("demo-modal-open");
      if (cleanupActiveDemo) {
        cleanupActiveDemo();
        cleanupActiveDemo = null;
      }
      if (activeTrigger && activeTrigger.isConnected) activeTrigger.focus({ preventScroll: true });
      if (closeTimer) window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        demoContent.replaceChildren();
        closeTimer = 0;
      }, 320);
    };

    const openDemo = (type, trigger) => {
      const templateId = templateIds[type];
      const template = templateId && document.getElementById(templateId);
      if (!template) return;
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = 0;
      }
      if (cleanupActiveDemo) cleanupActiveDemo();
      demoContent.replaceChildren(template.content.cloneNode(true));
      activeTrigger = trigger;
      demoShell.scrollTop = 0;
      demoModal.removeAttribute("inert");
      demoModal.setAttribute("aria-hidden", "false");
      demoModal.classList.add("is-open");
      document.documentElement.classList.add("demo-modal-open");
      document.body.classList.add("demo-modal-open");
      cleanupActiveDemo = type === "habit"
        ? initializeHabitDemo()
        : type === "budget"
          ? initializeBudgetDemo()
          : initializeMindDemo();
      window.requestAnimationFrame(() => {
        if (demoModal.classList.contains("is-open")) demoModal.querySelector(".demo-back-button").focus();
      });
    };

    document.querySelectorAll(".demo-trigger").forEach(trigger => {
      trigger.addEventListener("click", event => {
        event.preventDefault();
        openDemo(trigger.dataset.demo, trigger);
      });
    });

    demoModal.addEventListener("click", event => {
      if (event.target instanceof Element && event.target.closest("[data-demo-close]")) closeDemo();
    });

    document.addEventListener("keydown", event => {
      if (!demoModal.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDemo();
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...demoModal.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])")]
          .filter(element => !element.hidden && element.getClientRects().length > 0);
        if (focusable.length === 0) {
          event.preventDefault();
          demoShell.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  const footerContactForm = document.querySelector("[data-footer-contact-form]");
  if (footerContactForm) {
    const footerContactButton = footerContactForm.querySelector("button[type='submit']");
    const footerContactLabel = footerContactForm.querySelector("[data-footer-submit-label]");
    const footerContactStatus = footerContactForm.querySelector("[data-footer-contact-status]");
    footerContactForm.addEventListener("submit", event => {
      event.preventDefault();
      submitContactForm(footerContactForm, footerContactButton, footerContactLabel, footerContactStatus);
    });
  }

  const heroContactModal = document.getElementById("heroContactModal");
  const heroContactTrigger = document.querySelector(".hero-contact-trigger");
  if (heroContactModal && heroContactTrigger) {
    const contactPanel = heroContactModal.querySelector(".contact-modal-panel");
    const contactForm = heroContactModal.querySelector("[data-hero-contact-form]");
    const contactButton = contactForm.querySelector("button[type='submit']");
    const contactLabel = contactButton.querySelector("[data-hero-submit-label]");
    const contactStatus = heroContactModal.querySelector("[data-hero-contact-status]");
    let activeContactTrigger = null;
    let successCloseTimer = 0;

    const closeContactModal = () => {
      if (!heroContactModal.classList.contains("is-open")) return;
      heroContactModal.classList.remove("is-open");
      heroContactModal.setAttribute("aria-hidden", "true");
      heroContactModal.setAttribute("inert", "");
      document.documentElement.classList.remove("contact-popup-open");
      document.body.classList.remove("contact-popup-open");
      if (successCloseTimer) {
        window.clearTimeout(successCloseTimer);
        successCloseTimer = 0;
      }
      if (activeContactTrigger && activeContactTrigger.isConnected) {
        activeContactTrigger.focus({ preventScroll: true });
      }
    };

    heroContactTrigger.addEventListener("click", event => {
      event.preventDefault();
      activeContactTrigger = heroContactTrigger;
      contactStatus.hidden = true;
      contactStatus.textContent = "";
      contactStatus.classList.remove("is-error");
      heroContactModal.removeAttribute("inert");
      heroContactModal.setAttribute("aria-hidden", "false");
      heroContactModal.classList.add("is-open");
      document.documentElement.classList.add("contact-popup-open");
      document.body.classList.add("contact-popup-open");
      window.requestAnimationFrame(() => {
        if (heroContactModal.classList.contains("is-open")) {
          contactForm.elements.namedItem("name").focus();
        }
      });
    });

    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      if (successCloseTimer) {
        window.clearTimeout(successCloseTimer);
        successCloseTimer = 0;
      }
      submitContactForm(contactForm, contactButton, contactLabel, contactStatus, () => {
        successCloseTimer = window.setTimeout(closeContactModal, 2000);
      });
    });

    heroContactModal.addEventListener("click", event => {
      if (event.target instanceof Element && event.target.closest("[data-contact-close]")) {
        closeContactModal();
      } else if (event.target === heroContactModal) {
        closeContactModal();
      }
    });

    document.addEventListener("keydown", event => {
      if (!heroContactModal.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeContactModal();
        return;
      }
      if (event.key === "Tab") {
        const focusable = [...heroContactModal.querySelectorAll("button:not([disabled]), input:not([disabled]), textarea:not([disabled])")]
          .filter(element => !element.hidden && element.getClientRects().length > 0);
        if (focusable.length === 0) {
          event.preventDefault();
          contactPanel.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
