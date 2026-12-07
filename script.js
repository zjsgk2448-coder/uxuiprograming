const serviceName = "스마트 점심 메뉴 추천 서비스";
let isSubscribed = false;
let submitCount = 0;

// --- 다크모드 토글 기능 ---
const themeToggleBtn = document.querySelector("#theme-toggle");

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark-theme", isDark);
    if (themeToggleBtn) {
        themeToggleBtn.textContent = isDark ? "☀️ 라이트모드" : "🌙 다크모드";
    }
}

if (themeToggleBtn) {
    const savedTheme = localStorage.getItem("theme") || "light";
    applyTheme(savedTheme);

    themeToggleBtn.addEventListener("click", () => {
        const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
        localStorage.setItem("theme", nextTheme);
        applyTheme(nextTheme);
    });
}

// --- 이메일 구독 신청 기능 ---
function makeSubscribeMessage(email, subscribed) {
    if (subscribed === true) {
        return `${email}로 ${serviceName} 소식 신청이 완료되었습니다.`;
    }
    return "이메일을 입력한 뒤 신청해주세요.";
}

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("input[name='email']");
const subscribeButton = document.querySelector("#subscribe-button");
const subscribeMessage = document.querySelector("#subscribe-message");

function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function resetSubscribeButtonIfEdited() {
    if (isSubscribed && subscribeButton && subscribeButton.disabled) {
        subscribeButton.disabled = false;
        subscribeButton.textContent = "서비스 소식 신청하기";
    }
}

function handleSubscribe(event) {
    event.preventDefault();
    if (!emailInput || !subscribeMessage) return;

    const email = emailInput.value.trim();

    if (email === "") {
        subscribeMessage.textContent = "이메일 주소를 입력해주세요! (예: id@company.com)";
        subscribeMessage.classList.remove("is-success");
        emailInput.focus();
        return;
    }

    if (!isValidEmail(email)) {
        subscribeMessage.textContent = "올바른 이메일 형식이 아닙니다. '@'와 도메인을 확인해주세요.";
        subscribeMessage.classList.remove("is-success");
        emailInput.focus();
        return;
    }

    isSubscribed = true;
    submitCount += 1;

    subscribeMessage.textContent = makeSubscribeMessage(email, isSubscribed);
    subscribeMessage.classList.add("is-success");

    if (subscribeButton) {
        subscribeButton.textContent = "신청 완료";
        subscribeButton.disabled = true;
    }
    emailInput.value = "";
}

if (subscribeForm) {
    subscribeForm.addEventListener("submit", handleSubscribe);
}
if (emailInput) {
    emailInput.addEventListener("input", resetSubscribeButtonIfEdited);
}

// --- 취향 설정 인라인 영역 및 덮어쓰기 기능 ---
const btnPreference = document.querySelector("#btn-preference");
const preferenceSection = document.querySelector("#preference-section");
const preferenceForm = document.querySelector("#preference-form");
const preferenceResult = document.querySelector("#preference-result");
const resultText = document.querySelector("#result-text");
const btnEditPref = document.querySelector("#btn-edit-pref");

let savedPreferences = {
    categories: [],
    spicyLevel: "보통맛"
};

if (btnPreference && preferenceSection) {
    btnPreference.addEventListener("click", () => {
        preferenceSection.style.display = "block";
        preferenceSection.scrollIntoView({ behavior: "smooth" });
    });

    if (preferenceForm) {
        preferenceForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const selectedCategories = Array.from(
                document.querySelectorAll('input[name="category"]:checked')
            ).map((el) => el.value);

            const spicySelect = document.querySelector("#spicy-level");
            const spicyLevel = spicySelect ? spicySelect.value : "보통맛";

            if (selectedCategories.length === 0) {
                if (resultText) {
                    preferenceResult.style.display = "block";
                    resultText.innerHTML = `<span style="color:#e06b50; font-weight:bold;">⚠️ 선호하는 카테고리를 최소 1개 이상 선택해주세요!</span>`;
                }
                const firstCheckbox = document.querySelector('input[name="category"]');
                if (firstCheckbox) firstCheckbox.focus();
                return;
            }

            savedPreferences = {
                categories: selectedCategories,
                spicyLevel
            };

            if (resultText) {
                resultText.innerHTML = `• <strong>선호 카테고리:</strong> ${selectedCategories.join(", ")}<br>• <strong>매운맛:</strong> ${spicyLevel}`;
            }

            preferenceForm.style.display = "none";
            if (preferenceResult) {
                preferenceResult.style.display = "block";
            }

            btnPreference.textContent = "취향 설정 완료 ✔ (수정 가능)";
            btnPreference.style.backgroundColor = "#5c8a67";
        });
    }

    if (btnEditPref) {
        btnEditPref.addEventListener("click", () => {
            // 기존 선택값(체크박스, 매운맛)을 그대로 유지한 채 폼만 다시 표시
            document.querySelectorAll('input[name="category"]').forEach((el) => {
                el.checked = savedPreferences.categories.includes(el.value);
            });
            const spicySelect = document.querySelector("#spicy-level");
            if (spicySelect && savedPreferences.spicyLevel) {
                spicySelect.value = savedPreferences.spicyLevel;
            }

            if (preferenceResult) preferenceResult.style.display = "none";
            if (preferenceForm) preferenceForm.style.display = "block";
        });
    }
}

// --- 점심 메뉴 월드컵 기능 (대표 과업 + 결과 후 다음 행동 연결) ---
const btnWorldcup = document.querySelector("#btn-worldcup");
const worldcupSection = document.querySelector("#worldcup-section");
const closeWorldcup = document.querySelector("#close-worldcup");
const worldcupArena = document.querySelector("#worldcup-arena");
const worldcupResult = document.querySelector("#worldcup-result");
const worldcupRoundTitle = document.querySelector("#worldcup-round-title");
const foodName1 = document.querySelector("#food-name-1");
const foodName2 = document.querySelector("#food-name-2");
const winnerText = document.querySelector("#winner-text");
const btnRestartWorldcup = document.querySelector("#btn-restart-worldcup");

const foodPoolByCategory = {
    한식: ["제육볶음 🍱", "김치찌개 🍲", "된장찌개 🥣", "비빔밥 🥗"],
    일식: ["돈카츠 🍛", "초밥 🍣", "라멘 🍜", "규동 🍚"],
    중식: ["짜장면 🍜", "짬뽕 🌶️", "마라탕 🍲", "탕수육 🍖"],
    양식: ["파스타 🍝", "햄버거 🍔", "리조또 🍛", "샌드위치 🥪"]
};

const initialFoods = [
    "제육볶음 🍱", "김치찌개 🍲", "돈카츠 🍛", "짜장면 🍜",
    "짬뽕 🌶️", "초밥 🍣", "파스타 🍝", "햄버거 🍔"
];

let currentCandidates = [];
let nextRoundCandidates = [];
let matchIndex = 0;

function buildWorldcupCandidates() {
    if (savedPreferences.categories.length > 0) {
        const matched = [];
        savedPreferences.categories.forEach((cat) => {
            if (foodPoolByCategory[cat]) {
                matched.push(...foodPoolByCategory[cat]);
            }
        });
        const uniqueMatched = [...new Set(matched)];
        if (uniqueMatched.length >= 8) {
            return uniqueMatched.sort(() => Math.random() - 0.5).slice(0, 8);
        }
        const extras = initialFoods.filter((item) => !uniqueMatched.includes(item));
        return [...uniqueMatched, ...extras].slice(0, 8).sort(() => Math.random() - 0.5);
    }
    return [...initialFoods].sort(() => Math.random() - 0.5);
}

function ensureWorldcupNextActions() {
    if (!worldcupResult || document.querySelector("#worldcup-next-actions")) return;

    const actionsWrap = document.createElement("div");
    actionsWrap.id = "worldcup-next-actions";
    actionsWrap.style.marginTop = "12px";
    actionsWrap.style.display = "flex";
    actionsWrap.style.gap = "8px";
    actionsWrap.style.justifyContent = "center";
    actionsWrap.style.flexWrap = "wrap";

    const goPrefBtn = document.createElement("button");
    goPrefBtn.type = "button";
    goPrefBtn.className = "edit-btn";
    goPrefBtn.textContent = "취향 설정으로 이동";
    goPrefBtn.addEventListener("click", () => {
        if (preferenceSection) {
            preferenceSection.style.display = "block";
            preferenceSection.scrollIntoView({ behavior: "smooth" });
        }
    });

    const hideBtn = document.createElement("button");
    hideBtn.type = "button";
    hideBtn.className = "cancel-btn";
    hideBtn.textContent = "월드컵 접어두기";
    hideBtn.addEventListener("click", () => {
        if (worldcupSection) worldcupSection.style.display = "none";
    });

    actionsWrap.appendChild(goPrefBtn);
    actionsWrap.appendChild(hideBtn);
    worldcupResult.appendChild(actionsWrap);
}

if (btnWorldcup && worldcupSection) {
    btnWorldcup.addEventListener("click", () => {
        worldcupSection.style.display = "block";
        worldcupSection.scrollIntoView({ behavior: "smooth" });
        startWorldcup();
    });

    if (closeWorldcup) {
        closeWorldcup.addEventListener("click", () => {
            worldcupSection.style.display = "none";
        });
    }

    if (btnRestartWorldcup) {
        btnRestartWorldcup.addEventListener("click", () => {
            startWorldcup();
        });
    }
}

function startWorldcup() {
    currentCandidates = buildWorldcupCandidates();
    nextRoundCandidates = [];
    matchIndex = 0;
    if (worldcupArena) worldcupArena.style.display = "flex";
    if (worldcupResult) worldcupResult.style.display = "none";
    loadNextMatch();
}

function loadNextMatch() {
    if (matchIndex < currentCandidates.length) {
        let roundName = `${currentCandidates.length}강`;
        if (currentCandidates.length === 8) roundName = "8강";
        else if (currentCandidates.length === 4) roundName = "4강";
        else if (currentCandidates.length === 2) roundName = "결승";

        const totalMatchesInRound = currentCandidates.length / 2;
        const currentMatchNum = (matchIndex / 2) + 1;

        if (worldcupRoundTitle) {
            worldcupRoundTitle.textContent = `점심 메뉴 월드컵 (${roundName}) - ${currentMatchNum} / ${totalMatchesInRound} 경기`;
        }
        if (foodName1) foodName1.textContent = currentCandidates[matchIndex];
        if (foodName2) foodName2.textContent = currentCandidates[matchIndex + 1];
    } else if (nextRoundCandidates.length === 1) {
        if (worldcupArena) worldcupArena.style.display = "none";
        if (worldcupResult) {
            worldcupResult.style.display = "block";
            ensureWorldcupNextActions();
        }
        if (worldcupRoundTitle) {
            worldcupRoundTitle.textContent = "🏆 오늘의 점심 메뉴 선정 완료!";
        }
        if (winnerText) {
            winnerText.textContent = `${nextRoundCandidates[0]} (으)로 결정되었습니다!`;
        }
    } else {
        currentCandidates = [...nextRoundCandidates];
        nextRoundCandidates = [];
        matchIndex = 0;
        loadNextMatch();
    }
}

function selectFood(choice) {
    if (!currentCandidates[matchIndex] || !currentCandidates[matchIndex + 1]) return;
    const winner = choice === 0 ? currentCandidates[matchIndex] : currentCandidates[matchIndex + 1];
    nextRoundCandidates.push(winner);
    matchIndex += 2;
    loadNextMatch();
}

// --- 직장인 맛집 제보 기능 (HTML에 전용 영역이 없어도 자동 생성하여 동작) ---
const btnReview = document.querySelector("#btn-review");
const eventPracticeSection = document.querySelector("#event-practice");
const reviewList = [];

function createReviewBoxIfNeeded() {
    let box = document.querySelector("#review-section");
    if (box || !eventPracticeSection) return box;

    box = document.createElement("div");
    box.id = "review-section";
    box.className = "preference-box";
    box.style.display = "none";
    box.innerHTML = `
        <h2>⭐ 직장인 맛집 제보</h2>
        <p>주변 숨은 맛집 이름과 추천 메뉴를 입력해 공유해보세요.</p>
        <form id="review-form" style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
            <input type="text" id="review-place" placeholder="식당 이름 (예: 효성칼국수)" style="padding:10px; border-radius:8px; border:1px solid #cbd5e1;" />
            <input type="text" id="review-menu" placeholder="추천 메뉴 및 한줄평 (예: 바지락칼국수, 점심 회전 빠름)" style="padding:10px; border-radius:8px; border:1px solid #cbd5e1;" />
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="submit" class="save-btn">맛집 제보 등록</button>
                <button type="button" id="close-review" class="cancel-btn">접어두기</button>
            </div>
        </form>
        <p id="review-feedback" style="font-weight:600;"></p>
        <ul id="review-items" style="padding-left:18px; margin:8px 0 0;"></ul>
    `;

    eventPracticeSection.appendChild(box);

    const reviewForm = box.querySelector("#review-form");
    const placeInput = box.querySelector("#review-place");
    const menuInput = box.querySelector("#review-menu");
    const feedbackEl = box.querySelector("#review-feedback");
    const itemsEl = box.querySelector("#review-items");
    const closeBtn = box.querySelector("#close-review");

    reviewForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const place = placeInput.value.trim();
        const menu = menuInput.value.trim();

        if (!place || !menu) {
            feedbackEl.textContent = "식당 이름과 추천 메뉴를 모두 입력해주세요.";
            feedbackEl.style.color = "#e06b50";
            (!place ? placeInput : menuInput).focus();
            return;
        }

        reviewList.unshift({ place, menu });
        feedbackEl.textContent = `'${place}' 맛집 제보가 등록되었습니다!`;
        feedbackEl.style.color = "#5c8a67";

        itemsEl.innerHTML = reviewList
            .map((item) => `<li><strong>${item.place}</strong> - ${item.menu}</li>`)
            .join("");

        placeInput.value = "";
        menuInput.value = "";
        placeInput.focus();
    });

    closeBtn.addEventListener("click", () => {
        box.style.display = "none";
    });

    return box;
}

if (btnReview) {
    btnReview.addEventListener("click", () => {
        const box = createReviewBoxIfNeeded();
        if (box) {
            box.style.display = "block";
            box.scrollIntoView({ behavior: "smooth" });
            const placeInput = box.querySelector("#review-place");
            if (placeInput) placeInput.focus();
        }
    });
}
// 첫 화면 및 결과 후속 연결 버튼 이벤트
const heroStartWorldcup = document.querySelector("#hero-start-worldcup");
if (heroStartWorldcup && worldcupSection) {
    heroStartWorldcup.addEventListener("click", (e) => {
        e.preventDefault();
        worldcupSection.style.display = "block";
        worldcupSection.scrollIntoView({ behavior: "smooth" });
        startWorldcup();
    });
}

const heroStartPref = document.querySelector("#hero-start-pref");
if (heroStartPref && preferenceSection) {
    heroStartPref.addEventListener("click", (e) => {
        e.preventDefault();
        preferenceSection.style.display = "block";
        preferenceSection.scrollIntoView({ behavior: "smooth" });
    });
}

const btnPrefToWorldcup = document.querySelector("#btn-pref-to-worldcup");
if (btnPrefToWorldcup && worldcupSection) {
    btnPrefToWorldcup.addEventListener("click", () => {
        worldcupSection.style.display = "block";
        worldcupSection.scrollIntoView({ behavior: "smooth" });
        startWorldcup();
    });
}

const btnWinnerToReview = document.querySelector("#btn-winner-to-review");
if (btnWinnerToReview) {
    btnWinnerToReview.addEventListener("click", () => {
        const box = document.querySelector("#review-section") || createReviewBoxIfNeeded();
        if (box) {
            box.style.display = "block";
            box.scrollIntoView({ behavior: "smooth" });
            const menuInput = box.querySelector("#review-menu");
            if (menuInput && nextRoundCandidates[0]) {
                menuInput.value = `${nextRoundCandidates[0]} 추천! `;
            }
            const placeInput = box.querySelector("#review-place");
            if (placeInput) placeInput.focus();
        }
    });
}
