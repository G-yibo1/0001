export const taskDefinitions = {
  tea: { name: "冰室初体验", category: "美食", xp: 15,
    description: "走了这么久，肚子有些饿了。去红茶冰室坐坐，尝尝地道的香港味道吧！",
    goals: ["在红茶冰室完成一次用餐并结账"] },
  kaling: { name: "加连威旧闻", category: "社会实践", xp: 2,
    description: "繁华的街道背后，藏着一段令人唏嘘的往事。去了解这段被时间掩埋的城市记忆吧。",
    goals: ["了解加连威老道背后的历史往事"] },
  chongking: { name: "重庆大厦", category: "社会实践", xp: 2,
    description: "被称为“世界缩影”的重庆大厦，汇聚了来自不同国家和文化的人们。走进去看看，尝试与他们交流，并顺利离开吧！",
    goals: ["与大厦内的店主或居民交流一次", "找到出口并顺利离开重庆大厦"] },
  harbour: { name: "海港城 · ZARA", category: "社会实践", xp: 2,
    description: "在海港城的 ZARA，有人不小心遗失了重要的物品。帮帮他，一起把物品找回来吧！",
    goals: ["帮助他人找回遗失的物品"] },
};

// Keep the quest log across scenes for this page session only.
const records = new Map();
let lastSelected;
try { localStorage.removeItem("hong-kong-diary:quest-log"); } catch {}

export function syncTaskXp() {
  state.foodXp = 0;
  state.socialPracticeXp = 0;
  for (const task of records.values()) {
    if (!task.rewarded) continue;
    const { category, xp } = taskDefinitions[task.id];
    state[category === "美食" ? "foodXp" : "socialPracticeXp"] += xp;
  }
}

export function claimTask(id) {
  if (!records.has(id)) {
    records.set(id, { id, claimedAt: Date.now(), progress: {}, goals: [], completedAt: null, rewarded: false });
  }
  return records.get(id);
}

export function getTask(id) {
  return records.get(id);
}

export function taskCompleted(id) {
  return Boolean(records.get(id)?.completedAt);
}

export function saveTaskProgress(id, progress) {
  const task = records.get(id);
  if (!task || task.completedAt) return;
  Object.assign(task.progress, progress);
  if (id === "chongking" && progress.talked) task.goals[0] = true;
  if (id === "harbour" && progress.returned) task.goals[0] = true;
}

export function completeTask(id) {
  const task = records.get(id);
  if (!task || task.completedAt || (id === "chongking" && !task.goals[0])) return false;
  task.goals = taskDefinitions[id].goals.map(() => true);
  task.completedAt = Math.max(Date.now(), ...[...records.values()].map(record => (record.completedAt ?? 0) + 1));
  task.rewarded = true;
  syncTaskXp();
  return true;
}

export function listTasks() {
  return [...records.values()].sort((a, b) =>
    Number(Boolean(a.completedAt)) - Number(Boolean(b.completedAt))
    || (a.completedAt || a.claimedAt) - (b.completedAt || b.claimedAt));
}

export function rememberTask(id) {
  lastSelected = id;
}

export function preferredTask() {
  return records.get(lastSelected) ?? listTasks()[0];
}
