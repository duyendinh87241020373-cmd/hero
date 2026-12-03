/* ============================================================================
   Anh Hùng Javascript vs Rồng Già
   Giữ nguyên 100% logic JS từ bài học trên lớp (Quest 1 -> Quest 5),
   kết hợp giao diện trận đấu, hình ảnh, âm thanh và hiệu ứng chiến đấu.
   ============================================================================ */

// Biến toàn cục giữ nguyên đúng tên và kiểu như bài giảng trên lớp
var name = "Đinh Phạm Mỹ Duyên";
var mssv = 87241020373;
var level = 1;
var xp = 0;
var skillPoints = 5;
var strength = 0;
var agility = 0;
var intel = 0;
var tenNhap = "";
var luachon = "a";
var phancap = "";

var health = 105;
var maxHeroHealth = 105;
var dragonHealth = 600;
var maxDragonHealth = 600;
var dragonStr = 100;
var dragonAgi = 15;
var dragonInt = 80;
var gameContinue = false;

var turnCount = 0;
var isAnimating = false;
var autoTimer = null;

// --- Visual VFX Engine (Canvas particles & projectile animations) ---
const BattleVFX = (() => {
    const particles = [];
    let rafId = null;

    function getCanvas() {
        return document.getElementById("vfxCanvas");
    }

    function resize() {
        const canvas = getCanvas();
        if (!canvas) return;
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }

    function loop() {
        const canvas = getCanvas();
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life -= 1;
            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }
            const alpha = p.life / p.maxLife;
            if (p.kind === "slash") {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = alpha;
                ctx.lineWidth = p.width * alpha;
                ctx.shadowBlur = 18;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(0, 0, p.radius, -0.8, 0.8);
                ctx.stroke();
                ctx.restore();
            } else if (p.kind === "fireball") {
                p.x += p.vx;
                p.y += p.vy;
                ctx.save();
                ctx.globalAlpha = Math.min(1, alpha * 1.4);
                const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
                grad.addColorStop(0, "#fef08a");
                grad.addColorStop(0.5, "#f97316");
                grad.addColorStop(1, "rgba(220, 38, 38, 0)");
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                // Fire trail
                particles.push({
                    kind: "spark",
                    x: p.x + (Math.random() - 0.5) * 14,
                    y: p.y + (Math.random() - 0.5) * 14,
                    vx: 1.4 + Math.random() * 1.5,
                    vy: (Math.random() - 0.5) * 1.6,
                    radius: 3 + Math.random() * 4,
                    color: Math.random() > 0.4 ? "#fb923c" : "#fde047",
                    life: 14,
                    maxLife: 14
                });
            } else {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.08;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = p.color;
                ctx.shadowBlur = 10;
                ctx.shadowColor = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius * alpha, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        }

        if (particles.length > 0) {
            rafId = requestAnimationFrame(loop);
        } else {
            rafId = null;
        }
    }

    function kick() {
        resize();
        if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function spawnSlash(targetEl, isCrit) {
        const canvas = getCanvas();
        if (!canvas || !targetEl) return;
        const cRect = canvas.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const cx = tRect.left - cRect.left + tRect.width * 0.45;
        const cy = tRect.top - cRect.top + tRect.height * 0.5;

        particles.push({
            kind: "slash",
            x: cx,
            y: cy,
            angle: isCrit ? -0.55 : -0.35,
            radius: isCrit ? 78 : 58,
            width: isCrit ? 12 : 8,
            color: isCrit ? "#fde047" : "#38bdf8",
            life: 20,
            maxLife: 20
        });
        if (isCrit) {
            particles.push({
                kind: "slash",
                x: cx,
                y: cy,
                angle: 0.75,
                radius: 74,
                width: 10,
                color: "#fb923c",
                life: 22,
                maxLife: 22
            });
        }

        const count = isCrit ? 28 : 14;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = (isCrit ? 4.5 : 2.8) + Math.random() * 4;
            particles.push({
                kind: "spark",
                x: cx,
                y: cy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 1.2,
                radius: isCrit ? 6 : 4,
                color: isCrit ? "#fde047" : "#7dd3fc",
                life: 24,
                maxLife: 24
            });
        }
        kick();
    }

    function spawnFireball(fromEl, toEl, isCrit) {
        const canvas = getCanvas();
        if (!canvas || !fromEl || !toEl) return;
        const cRect = canvas.getBoundingClientRect();
        const fRect = fromEl.getBoundingClientRect();
        const tRect = toEl.getBoundingClientRect();

        const startX = fRect.left - cRect.left + fRect.width * 0.22;
        const startY = fRect.top - cRect.top + fRect.height * 0.36;
        const endX = tRect.left - cRect.left + tRect.width * 0.55;
        const endY = tRect.top - cRect.top + tRect.height * 0.48;
        const frames = 16;

        particles.push({
            kind: "fireball",
            x: startX,
            y: startY,
            vx: (endX - startX) / frames,
            vy: (endY - startY) / frames,
            radius: isCrit ? 34 : 24,
            life: frames,
            maxLife: frames
        });
        kick();
    }

    function spawnExplosion(targetEl, isCrit) {
        const canvas = getCanvas();
        if (!canvas || !targetEl) return;
        const cRect = canvas.getBoundingClientRect();
        const tRect = targetEl.getBoundingClientRect();
        const cx = tRect.left - cRect.left + tRect.width * 0.52;
        const cy = tRect.top - cRect.top + tRect.height * 0.48;
        const count = isCrit ? 34 : 18;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 2.5 + Math.random() * (isCrit ? 6 : 4);
            particles.push({
                kind: "spark",
                x: cx,
                y: cy,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - 1.5,
                radius: isCrit ? 7 : 5,
                color: i % 2 === 0 ? "#ef4444" : "#fde047",
                life: 26,
                maxLife: 26
            });
        }
        kick();
    }

    return { spawnSlash, spawnFireball, spawnExplosion, resize };
})();

// --- UI Helpers ---
function showFloating(targetEl, text, cls) {
    const stage = document.getElementById("arenaStage");
    if (!stage || !targetEl) return;
    const sRect = stage.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const div = document.createElement("div");
    div.className = "floating-text " + cls;
    div.textContent = text;
    div.style.left = (tRect.left - sRect.left + tRect.width * 0.5) + "px";
    div.style.top = (tRect.top - sRect.top + 14) + "px";
    stage.appendChild(div);
    setTimeout(() => div.remove(), 1060);
}

function triggerClass(el, cls, duration = 480) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), duration);
}

function appendLog(msg, type = "hero") {
    const list = document.getElementById("combatLog");
    if (!list) return;
    const item = document.createElement("div");
    item.className = "log-entry " + type;
    item.textContent = msg;
    list.prepend(item);
}

function appendDocOutput(lines, consoleLines) {
    const box = document.getElementById("docOutput");
    if (!box) return;
    box.innerHTML =
        lines.map((l) => `<div>${l}</div>`).join("") +
        `<hr style="border-color:rgba(148,163,184,0.2);margin:8px 0;">` +
        `<div style="color:#38bdf8;">// console.log output:</div>` +
        consoleLines.map((c) => `<div style="color:#94a3b8;">&gt; ${c}</div>`).join("");
}

function updateHUD() {
    const heroPct = Math.max(0, Math.min(100, (health / maxHeroHealth) * 100));
    const dragonPct = Math.max(0, Math.min(100, (dragonHealth / maxDragonHealth) * 100));

    document.getElementById("heroHpFill").style.width = heroPct + "%";
    document.getElementById("heroHpTrail").style.width = heroPct + "%";
    document.getElementById("dragonHpFill").style.width = dragonPct + "%";
    document.getElementById("dragonHpTrail").style.width = dragonPct + "%";

    document.getElementById("heroHpText").textContent = `${Math.max(0, Math.round(health))} / ${maxHeroHealth} HP`;
    document.getElementById("dragonHpText").textContent = `${Math.max(0, Math.round(dragonHealth))} / ${maxDragonHealth} HP`;

    document.getElementById("hudHeroName").textContent = `${name} (${phancap})`;
    document.getElementById("hudHeroBadge").textContent = `Cấp ${level} • MSSV ${mssv}`;
    document.getElementById("turnPill").textContent = gameContinue ? `Lượt ${turnCount}` : (turnCount === 0 ? "Sẵn sàng" : "Kết thúc");

    document.getElementById("statStrip").innerHTML = `
        <div class="stat-chip">Nghề: <b>${phancap}</b></div>
        <div class="stat-chip">Level: <b>${level}</b></div>
        <div class="stat-chip">XP: <b>${xp}</b></div>
        <div class="stat-chip">SkillPts: <b>${skillPoints}</b></div>
        <div class="stat-chip">STR: <b>${strength}</b></div>
        <div class="stat-chip">AGI (Né): <b>${agility}%</b></div>
        <div class="stat-chip">INT (Chí mạng): <b>${intel}%</b></div>
    `;
}

function setHeroArtwork(choice) {
    const img = document.getElementById("heroSprite");
    if (!img) return;
    if (choice === "a") img.src = "assets/images/hero-warrior.svg";
    else if (choice === "b") img.src = "assets/images/hero-assassin.svg";
    else img.src = "assets/images/hero-hunter.svg";
}

function stopAuto() {
    if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
    }
    const autoBtn = document.getElementById("btnAuto");
    if (autoBtn) autoBtn.textContent = "⚡ Tự Động Đánh";
}

function showResult(win, msg) {
    stopAuto();
    const banner = document.getElementById("resultBanner");
    const title = document.getElementById("resultTitle");
    const desc = document.getElementById("resultDesc");
    banner.className = "result-banner show " + (win ? "win" : "lose");
    title.textContent = win ? "CHIẾN THẮNG!!!" : "THẤT BẠI!!!";
    desc.textContent = msg;

    if (win) {
        document.getElementById("dragonSprite").classList.add("defeated");
        SoundEngine.play("victory");
    } else {
        document.getElementById("heroSprite").classList.add("defeated");
        SoundEngine.play("defeat");
    }
    document.getElementById("btnAttack").disabled = true;
    document.getElementById("btnAuto").disabled = true;
}

// --- Core Quest 1 -> Quest 5 Logic (Giữ nguyên logic JS hiện tại) ---
function startNewAdventure() {
    stopAuto();
    isAnimating = false;
    SoundEngine.ensureContext();

    const inputName = (document.getElementById("heroNameInput").value || "").trim() || "Nguyễn Mạnh Tuấn";
    const inputMssv = Number(document.getElementById("heroMssvInput").value) || 311111223;
    const verifyName = (document.getElementById("verifyNameInput").value || "").trim();
    const chosenClass = document.querySelector('input[name="classChoice"]:checked')?.value || "a";

    // Reset sprites and banner
    document.getElementById("heroSprite").classList.remove("defeated");
    document.getElementById("dragonSprite").classList.remove("defeated");
    document.getElementById("resultBanner").className = "result-banner";
    document.getElementById("combatLog").innerHTML = "";

    // === QUEST 1 & 2 ===
    name = inputName;
    mssv = inputMssv;
    const docLines = [];
    const consoleLines = [];

    docLines.push(`Tôi tên là ${name} - MSSV: ${mssv} sẽ quyết tâm trở thành 1 anh hùng JS!`);

    level = 1;
    xp = 0;
    skillPoints = 5;
    level++;
    xp = 150 * (level - 1) + 200;
    skillPoints = skillPoints + xp / 10;

    docLines.push(`${name} sẽ là Anh Hùng Javascript!`);
    docLines.push(`Cấp độ hiện tại của bạn là ${level}`);

    strength = 0.6 * skillPoints + 0.1 * xp;
    agility = 0.2 * skillPoints + 0.2 * xp;
    intel = 0.2 * skillPoints + 10 * level;

    docLines.push(`Chỉ số strength của bạn là ${strength}`);
    docLines.push(`LEVEL UP! Chúc mừng bạn lên cấp 3! XP +200`);
    xp = xp + 200;

    // === QUEST 3 ===
    tenNhap = verifyName;
    if (name == tenNhap) {
        const okMsg = "Chính xác! Bạn có trí nhớ rất tốt! intel + 5";
        console.log(okMsg);
        consoleLines.push(okMsg);
        intel += 5;
    } else {
        const failMsg = "Tệ thật! Tên chính mình mà không nhớ! intel - 5";
        console.log(failMsg);
        consoleLines.push(failMsg);
        intel -= 5;
    }

    // === QUEST 4 ===
    luachon = chosenClass;
    phancap = "";
    switch (luachon) {
        case "a":
            phancap = "Chiến Binh";
            strength += 15;
            agility -= 10;
            intel -= 5;
            break;
        case "b":
            phancap = "Sát Thủ";
            strength -= 15;
            agility += 10;
            intel += 5;
            break;
        case "c":
            phancap = "Thợ Săn";
            strength -= 15;
            agility += 15;
            break;
    }
    docLines.push(`LEVEL UP! Chúc mừng bạn lên cấp 4! XP +700`);
    xp += 700;

    // === QUEST 5: CHUẨN BỊ CHIẾN ĐẤU VỚI RỒNG GIÀ ===
    level = 5; // Đảm bảo bạn sẽ ở cấp độ 5
    health = level + 100; // Khi lượng máu <= 0 thì bạn sẽ chết
    maxHeroHealth = health;

    console.log(strength);
    console.log(agility);
    console.log(intel);
    consoleLines.push(`strength = ${strength} (Sát thương)`);
    consoleLines.push(`agility = ${agility} (Xác suất né đòn)`);
    consoleLines.push(`intel = ${intel} (Xác suất chí mạng)`);

    dragonHealth = 600;
    maxDragonHealth = 600;
    dragonStr = 100;
    dragonAgi = 15;
    dragonInt = 80;

    gameContinue = true;
    turnCount = 0;

    setHeroArtwork(luachon);
    appendDocOutput(docLines, consoleLines);
    appendLog(`⚔️ ${name} (${phancap} - Cấp ${level}) bước vào Đấu Trường đối đầu Rồng Già (600 HP)!`, "hero");
    SoundEngine.play("levelup");
    updateHUD();

    document.getElementById("btnAttack").disabled = false;
    document.getElementById("btnAuto").disabled = false;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Thực thi 1 vòng lặp của while (gameContinue) giữ nguyên đúng công thức và thông điệp gốc
async function playOneTurn() {
    if (!gameContinue || isAnimating) return;
    isAnimating = true;
    turnCount++;
    updateHUD();

    const heroEl = document.getElementById("heroSprite");
    const dragonEl = document.getElementById("dragonSprite");
    const arenaWrap = document.getElementById("arenaWrapper");

    document.getElementById("btnAttack").disabled = true;

    // --- Anh hùng tấn công! ---
    triggerClass(heroEl, "hero-attack", 480);
    await wait(160);

    var heroHit = Math.random() * 100 > dragonAgi;
    if (heroHit) {
        dragonHealth = dragonHealth - strength;
        SoundEngine.play("slash");
        BattleVFX.spawnSlash(dragonEl, false);
        triggerClass(dragonEl, "hit-flash", 400);
        showFloating(dragonEl, `-${strength}`, "dmg-hero");
        appendLog(`[Lượt ${turnCount}] TRẢM LONG! Bạn gây sát thương ${strength} điểm cho Rồng!`, "hero");
        updateHUD();

        var heroCritical = Math.random() * 100 < intel;
        if (heroCritical) {
            await wait(320);
            dragonHealth = dragonHealth - strength * 2; // Double damage
            SoundEngine.play("crit");
            BattleVFX.spawnSlash(dragonEl, true);
            triggerClass(arenaWrap, "shake", 420);
            triggerClass(dragonEl, "hit-flash", 420);
            showFloating(dragonEl, `CHÍ MẠNG! -${strength * 2}`, "dmg-crit");
            appendLog(`[Lượt ${turnCount}] CHÍ MẠNG! Bạn gây sát thương chí mạng thêm ${strength * 2} điểm cho Rồng!`, "crit");
            updateHUD();
        }
    } else {
        SoundEngine.play("dodge");
        triggerClass(dragonEl, "dragon-dodge", 450);
        showFloating(dragonEl, "XÍ HỤT!", "miss");
        appendLog(`[Lượt ${turnCount}] XÍ HỤT! Rồng đã lượn tránh được đòn tấn công của Bạn!`, "miss");
    }

    await wait(520);

    // --- Kiểm tra Rồng bại trận hoặc Rồng tấn công! ---
    var dragonHit = Math.random() * 100 > agility;
    if (dragonHealth <= 0) {
        // Rồng bận thở
        gameContinue = false;
        xp += 600;
        level = 6;
        updateHUD();
        const winText = 'CHIẾN THẮNG!!! Chúc mừng bạn đã chiến thắng!!! BATTLE WON! Danh hiệu "Dũng sĩ diệt Rồng" — Lên cấp 6! XP +600';
        appendLog(winText, "win");
        showResult(true, winText);
        isAnimating = false;
        return;
    } else {
        triggerClass(dragonEl, "dragon-attack", 520);
        await wait(140);

        if (dragonHit) {
            BattleVFX.spawnFireball(dragonEl, heroEl, false);
            SoundEngine.play("fireball");
            await wait(270);

            health = health - dragonStr;
            BattleVFX.spawnExplosion(heroEl, false);
            triggerClass(heroEl, "hit-flash", 400);
            showFloating(heroEl, `-${dragonStr}`, "dmg-dragon");
            appendLog(`[Lượt ${turnCount}] HỎA CẦU! Rồng gây sát thương ${dragonStr} điểm cho Bạn!`, "dragon");
            updateHUD();

            var dragonCritical = Math.random() * 100 < dragonInt;
            if (dragonCritical) {
                await wait(320);
                health = health - dragonStr * 2; // Double damage
                SoundEngine.play("crit");
                BattleVFX.spawnExplosion(heroEl, true);
                triggerClass(arenaWrap, "shake", 420);
                triggerClass(heroEl, "hit-flash", 420);
                showFloating(heroEl, `CHÍ MẠNG! -${dragonStr * 2}`, "dmg-crit");
                appendLog(`[Lượt ${turnCount}] CHÍ MẠNG! Rồng gây sát thương chí mạng thêm ${dragonStr * 2} điểm cho Bạn!`, "crit");
                updateHUD();
            }
        } else {
            BattleVFX.spawnFireball(dragonEl, heroEl, false);
            SoundEngine.play("dodge");
            await wait(190);
            triggerClass(heroEl, "hero-dodge", 450);
            showFloating(heroEl, "XÍ HỤT! NÉ ĐÒN!", "miss");
            appendLog(`[Lượt ${turnCount}] XÍ HỤT! Bạn đã tránh được đòn tấn công từ Rồng!`, "miss");
        }

        await wait(440);

        // Kiểm tra xem Anh Hùng có bị nướng?
        if (health <= 0) {
            gameContinue = false;
            updateHUD();
            const loseText = "THẤT BẠI!!! Chúc mừng bạn đã có tên trên menu món tối của Rồng: Hiệp sĩ nướng lá lốt!";
            appendLog(loseText, "lose");
            showResult(false, loseText);
            isAnimating = false;
            return;
        }
    }

    isAnimating = false;
    if (gameContinue) {
        document.getElementById("btnAttack").disabled = false;
    }
}

// --- Event Wiring ---
window.addEventListener("DOMContentLoaded", () => {
    window.addEventListener("resize", BattleVFX.resize);

    document.querySelectorAll(".class-card").forEach((card) => {
        card.addEventListener("click", () => {
            document.querySelectorAll(".class-card").forEach((c) => c.classList.remove("selected"));
            card.classList.add("selected");
            const radio = card.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
            setHeroArtwork(radio.value);
        });
    });

    document.getElementById("btnStart").addEventListener("click", startNewAdventure);
    document.getElementById("btnReplay").addEventListener("click", startNewAdventure);
    document.getElementById("btnAttack").addEventListener("click", playOneTurn);

    document.getElementById("btnAuto").addEventListener("click", () => {
        if (!gameContinue) return;
        if (autoTimer) {
            stopAuto();
            return;
        }
        document.getElementById("btnAuto").textContent = "⏸ Dừng Auto";
        playOneTurn();
        autoTimer = setInterval(() => {
            if (!gameContinue) {
                stopAuto();
                return;
            }
            if (!isAnimating) playOneTurn();
        }, 1600);
    });

    document.getElementById("btnMute").addEventListener("click", (e) => {
        const nowMuted = SoundEngine.setMuted(!SoundEngine.isMuted());
        e.currentTarget.textContent = nowMuted ? "🔇 Tắt Âm Thanh" : "🔊 Âm Thanh: Bật";
    });

    // Khởi tạo sẵn trận đấu lần đầu ngay khi mở trang
    startNewAdventure();
});
