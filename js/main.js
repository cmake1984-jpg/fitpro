// ========================================
// 메인 JavaScript 파일
// 네비게이션, 모달, 전역 기능
// ========================================

// 전역 변수
let currentPage = 'dashboard';
let userData = {
    startWeight: 95.0,
    currentWeight: 95.0,
    targetWeight: 85.0,
    height: 180,
    age: null,
    gender: 'male'
};

// ========== 초기화 ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('FitPro 앱 초기화 중...');
    
    // 네비게이션 이벤트 리스너
    setupNavigation();
    
    // 운동 탭 이벤트 리스너
    setupWorkoutTabs();
    
    // 체중 폼 이벤트 리스너
    setupWeightForm();
    
    // 식사 폼 이벤트 리스너
    setupMealForm();
    
    // 오늘 날짜 설정
    setTodayDate();
    
    // 로컬 스토리지에서 데이터 로드
    loadFromLocalStorage();
    
    // 대시보드 업데이트
    updateDashboard();
    
    // 체중 모달에 오늘 날짜 설정
    document.getElementById('weight-date').valueAsDate = new Date();
    
    console.log('초기화 완료!');
});

// ========== 네비게이션 ==========
function setupNavigation() {
    // 데스크톱 네비게이션
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            navigateToPage(page);
        });
    });
    
    // 모바일 네비게이션
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    // 모든 페이지 숨기기
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
    });
    
    // 선택한 페이지 표시
    document.getElementById(`${page}-page`).classList.add('active');
    
    // 네비게이션 활성화 상태 업데이트
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    document.querySelectorAll(`[data-page="${page}"]`).forEach(link => {
        link.classList.add('active');
    });
    
    currentPage = page;
    
    // 페이지별 데이터 로드
    if (page === 'progress') {
        loadProgressCharts();
    } else if (page === 'dashboard') {
        updateDashboard();
    } else if (page === 'diet') {
        loadTodayDietLogs();
    }
    
    // 맨 위로 스크롤
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 빠른 네비게이션 함수들
function goToWorkout() {
    navigateToPage('workout');
}

function goToDiet() {
    navigateToPage('diet');
}

// ========== 운동 탭 ==========
function setupWorkoutTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const day = this.dataset.day;
            switchWorkoutDay(day);
        });
    });
    
    // 운동 완료 체크박스 로드
    loadExerciseCheckboxes();
}

function switchWorkoutDay(day) {
    // 모든 탭 비활성화
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 선택한 탭 활성화
    document.querySelector(`[data-day="${day}"]`).classList.add('active');
    
    // 모든 워크아웃 콘텐츠 숨기기
    document.querySelectorAll('.workout-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // 선택한 워크아웃 콘텐츠 표시
    document.getElementById(`${day}-content`).classList.add('active');
}

// ========== 로컬 스토리지 관리 ==========
function saveToLocalStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        console.log(`저장됨: ${key}`, data);
    } catch (error) {
        console.error('로컬 스토리지 저장 오류:', error);
    }
}

function loadFromLocalStorage() {
    try {
        // 사용자 데이터 로드
        const savedUserData = localStorage.getItem('userData');
        if (savedUserData) {
            userData = JSON.parse(savedUserData);
            console.log('사용자 데이터 로드됨:', userData);
        }
        
        // 운동 완료 상태 로드
        loadExerciseCheckboxes();
        
    } catch (error) {
        console.error('로컬 스토리지 로드 오류:', error);
    }
}

// ========== 대시보드 업데이트 ==========
function updateDashboard() {
    // 현재 체중 표시
    document.getElementById('current-weight').textContent = `${userData.currentWeight.toFixed(1)}kg`;
    
    // BMI 계산 및 표시
    const bmi = calculateBMI(userData.currentWeight, userData.height);
    document.getElementById('current-bmi').textContent = bmi.toFixed(1);
    
    // 체중 감량 진행률
    const weightLoss = userData.startWeight - userData.currentWeight;
    const targetLoss = userData.startWeight - userData.targetWeight;
    const progress = Math.max(0, Math.min(100, (weightLoss / targetLoss) * 100));
    
    document.querySelector('#weight-progress-bar .progress-fill').style.width = `${progress}%`;
    document.getElementById('weight-progress-text').textContent = `${progress.toFixed(0)}% 달성`;
    
    // 체중 변화 표시
    document.getElementById('weight-change').textContent = weightLoss > 0 ? 
        `-${weightLoss.toFixed(1)}kg` : `${Math.abs(weightLoss).toFixed(1)}kg`;
    
    document.getElementById('weight-to-goal').textContent = 
        `${(userData.currentWeight - userData.targetWeight).toFixed(1)}kg`;
    
    // 오늘의 운동 표시
    const today = new Date().getDay(); // 0 (일요일) ~ 6 (토요일)
    const workoutDays = {
        1: 'Day 1: 상체 집중',
        2: 'Day 2: 하체 강화',
        3: 'Day 3: 전신 서킷',
        4: 'Day 4: 컨디셔닝',
        5: '휴식일',
        6: '휴식일',
        0: '휴식일'
    };
    
    document.getElementById('today-workout').textContent = workoutDays[today] || 'Day 1: 상체 집중';
    
    // 이번 주 운동 완료 횟수 (로컬스토리지에서 로드)
    updateWeeklyWorkoutCount();
    
    // 오늘의 칼로리 (로컬스토리지에서 로드)
    updateTodayCalories();
    
    // 최근 활동 표시
    displayRecentActivities();
}

function calculateBMI(weight, height) {
    const heightM = height / 100;
    return weight / (heightM * heightM);
}

function updateWeeklyWorkoutCount() {
    const workoutLogs = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    const thisWeekStart = getWeekStart();
    
    const thisWeekWorkouts = workoutLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= thisWeekStart;
    });
    
    const count = thisWeekWorkouts.length;
    document.getElementById('week-workouts').textContent = count;
    document.getElementById('workouts-left').textContent = Math.max(0, 4 - count);
}

function updateTodayCalories() {
    const today = new Date().toDateString();
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    const todayLogs = dietLogs.filter(log => {
        const logDate = new Date(log.date).toDateString();
        return logDate === today;
    });
    
    const totalCalories = todayLogs.reduce((sum, log) => sum + log.calories, 0);
    
    document.getElementById('today-calories').textContent = totalCalories;
    document.getElementById('remaining-calories').textContent = Math.max(0, 1900 - totalCalories);
}

function displayRecentActivities() {
    const activityList = document.getElementById('recent-activity-list');
    const workoutLogs = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    // 모든 활동 합치기
    let activities = [];
    
    workoutLogs.forEach(log => {
        activities.push({
            type: 'workout',
            date: new Date(log.date),
            text: `${log.dayType} 운동 완료`,
            icon: 'fa-dumbbell',
            color: '#667eea'
        });
    });
    
    weightLogs.forEach(log => {
        activities.push({
            type: 'weight',
            date: new Date(log.date),
            text: `체중 기록: ${log.weight}kg`,
            icon: 'fa-weight',
            color: '#43e97b'
        });
    });
    
    dietLogs.slice(0, 10).forEach(log => {
        activities.push({
            type: 'diet',
            date: new Date(log.date),
            text: `${getMealTypeKorean(log.mealType)} - ${log.calories}kcal`,
            icon: 'fa-utensils',
            color: '#f5576c'
        });
    });
    
    // 날짜순 정렬 (최신순)
    activities.sort((a, b) => b.date - a.date);
    
    // 최근 10개만 표시
    activities = activities.slice(0, 10);
    
    if (activities.length === 0) {
        activityList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>아직 기록된 활동이 없습니다.</p>
                <p class="empty-detail">운동이나 식사를 기록해보세요!</p>
            </div>
        `;
        return;
    }
    
    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon" style="background: ${activity.color}20; color: ${activity.color};">
                <i class="fas ${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <h4>${activity.text}</h4>
                <p>${formatDate(activity.date)}</p>
            </div>
        </div>
    `).join('');
}

function getMealTypeKorean(type) {
    const types = {
        'breakfast': '아침',
        'lunch': '점심',
        'dinner': '저녁',
        'snack': '간식'
    };
    return types[type] || type;
}

function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (minutes < 1) return '방금 전';
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;
    if (days < 7) return `${days}일 전`;
    
    return date.toLocaleDateString('ko-KR');
}

function getWeekStart() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // 월요일을 주 시작으로
    return new Date(now.setDate(diff));
}

// ========== 체중 기록 모달 ==========
function setupWeightForm() {
    const form = document.getElementById('weight-form');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const weight = parseFloat(document.getElementById('weight-input').value);
        const date = document.getElementById('weight-date').value;
        const notes = document.getElementById('weight-notes').value;
        
        if (!weight || !date) {
            alert('체중과 날짜를 입력해주세요.');
            return;
        }
        
        // 체중 기록 저장
        const weightLog = {
            id: Date.now().toString(),
            date: new Date(date).toISOString(),
            weight: weight,
            notes: notes
        };
        
        // 로컬 스토리지에 저장
        const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
        weightLogs.push(weightLog);
        localStorage.setItem('weightLogs', JSON.stringify(weightLogs));
        
        // 현재 체중 업데이트
        userData.currentWeight = weight;
        saveToLocalStorage('userData', userData);
        
        // RESTful API에도 저장 시도
        try {
            await saveWeightToAPI(weightLog);
        } catch (error) {
            console.error('API 저장 오류:', error);
        }
        
        // 폼 초기화
        form.reset();
        document.getElementById('weight-date').valueAsDate = new Date();
        
        // 모달 닫기
        closeWeightModal();
        
        // 대시보드 업데이트
        updateDashboard();
        
        // 성공 메시지
        showNotification('체중이 기록되었습니다! 🎉');
    });
}

function showWeightModal() {
    const modal = document.getElementById('weight-modal');
    modal.classList.add('active');
}

function closeWeightModal() {
    const modal = document.getElementById('weight-modal');
    modal.classList.remove('active');
}

// ========== 식사 기록 모달 ==========
function setupMealForm() {
    const form = document.getElementById('meal-form');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const mealType = document.getElementById('meal-type-input').value;
        const foodDescription = document.getElementById('food-description').value;
        const calories = parseInt(document.getElementById('calories-input').value);
        const protein = parseFloat(document.getElementById('protein-input').value) || 0;
        const carbs = parseFloat(document.getElementById('carbs-input').value) || 0;
        const fat = parseFloat(document.getElementById('fat-input').value) || 0;
        
        if (!mealType || !foodDescription || !calories) {
            alert('필수 항목을 모두 입력해주세요.');
            return;
        }
        
        // 식사 기록 저장
        const mealLog = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            mealType: mealType,
            foodDescription: foodDescription,
            calories: calories,
            protein: protein,
            carbs: carbs,
            fat: fat
        };
        
        // 로컬 스토리지에 저장
        const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
        dietLogs.push(mealLog);
        localStorage.setItem('dietLogs', JSON.stringify(dietLogs));
        
        // RESTful API에도 저장 시도
        try {
            await saveDietToAPI(mealLog);
        } catch (error) {
            console.error('API 저장 오류:', error);
        }
        
        // 폼 초기화
        form.reset();
        
        // 모달 닫기
        closeMealModal();
        
        // 식단 페이지 업데이트
        loadTodayDietLogs();
        updateDashboard();
        
        // 성공 메시지
        showNotification('식사가 기록되었습니다! 🍽️');
    });
}

function showMealForm(mealType) {
    const modal = document.getElementById('meal-modal');
    const title = document.getElementById('meal-type-title');
    const input = document.getElementById('meal-type-input');
    
    const mealNames = {
        'breakfast': '아침',
        'lunch': '점심',
        'dinner': '저녁',
        'snack': '간식'
    };
    
    title.textContent = mealNames[mealType];
    input.value = mealType;
    
    modal.classList.add('active');
}

function closeMealModal() {
    const modal = document.getElementById('meal-modal');
    modal.classList.remove('active');
}

// ========== 알림 표시 ==========
function showNotification(message) {
    // 간단한 알림 (나중에 토스트 메시지로 개선 가능)
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.2);
        z-index: 9999;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ========== 날짜 유틸리티 ==========
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        if (!input.value) {
            input.value = today;
        }
    });
}

// ========== API 함수들 (나중에 사용) ==========
async function saveWeightToAPI(weightLog) {
    try {
        const response = await fetch('tables/weight_logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(weightLog)
        });
        
        if (!response.ok) {
            throw new Error('API 저장 실패');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Weight API 오류:', error);
        throw error;
    }
}

async function saveDietToAPI(mealLog) {
    try {
        const response = await fetch('tables/diet_logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(mealLog)
        });
        
        if (!response.ok) {
            throw new Error('API 저장 실패');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Diet API 오류:', error);
        throw error;
    }
}

async function saveWorkoutToAPI(workoutLog) {
    try {
        const response = await fetch('tables/workout_logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(workoutLog)
        });
        
        if (!response.ok) {
            throw new Error('API 저장 실패');
        }
        
        return await response.json();
    } catch (error) {
        console.error('Workout API 오류:', error);
        throw error;
    }
}

// ========== CSS 애니메이션 추가 ==========
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);