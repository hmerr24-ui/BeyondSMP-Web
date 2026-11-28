(() => {
  const target = document.getElementById("roadmap-content");
  const endpoint = "https://staff.beyond-smp.com/api/roadmap";
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const render = (data) => {
    target.replaceChildren();
    const stages = Array.isArray(data.categories) ? data.categories : [];
    if (!stages.length) {
      target.append(el("p", "roadmap-empty", "The Beyond SMP roadmap is being prepared. Check back soon!"));
      return;
    }
    const list = el("div", "roadmap-stages");
    stages.forEach((stage) => {
      const status = stage.status === "Done" ? "done" : stage.status === "In progress" ? "in-progress" : "planned";
      const card = el("section", "roadmap-stage " + status);
      const head = el("div", "roadmap-stage-head");
      head.append(el("h2", "", stage.name || "Untitled category"));
      const meter = el("span", "roadmap-stage-summary");
      const progress = Math.max(0, Math.min(100, Number(stage.progress) || 0));
      for (let i = 0; i < 10; i++) {
        const bit = el("i", i < Math.round(progress / 10) ? "filled" : "");
        meter.append(bit);
      }
      head.append(meter, el("span", "roadmap-stage-status", stage.status || "Planned"));
      card.append(head);
      if (stage.description) card.append(el("p", "roadmap-stage-description", stage.description));
      const goals = Array.isArray(stage.goals) ? stage.goals : [];
      if (goals.length) {
        const ul = el("ul", "roadmap-goal-list");
        goals.forEach((goal) => {
          const goalState = goal.status === "Done" ? "done" : goal.status === "In progress" ? "in-progress" : "planned";
          const li = el("li", "roadmap-goal " + goalState);
          li.append(el("span", "", goal.title || "Untitled goal"));
          if (goal.description) li.append(el("span", "roadmap-stage-description", " · " + goal.description));
          if (Number(goal.progress) > 0 && Number(goal.progress) < 100) {
            const track = el("div", "roadmap-goal-track");
            const fill = el("i");
            fill.style.width = Math.max(0, Math.min(100, Number(goal.progress))) + "%";
            track.append(fill);
            li.append(track);
          }
          ul.append(li);
        });
        card.append(ul);
      }
      list.append(card);
    });
    target.append(list);
    if (data.updated_at) {
      const date = new Date(data.updated_at);
      if (!Number.isNaN(date.valueOf())) target.append(el("p", "roadmap-updated", "Last updated " + date.toLocaleDateString()));
    }
  };
  fetch(endpoint, { headers: { Accept: "application/json" } })
    .then((response) => { if (!response.ok) throw new Error("Roadmap unavailable"); return response.json(); })
    .then(render)
    .catch(() => target.replaceChildren(el("p", "roadmap-error", "The roadmap couldn’t load right now. Please try again soon.")));
})();