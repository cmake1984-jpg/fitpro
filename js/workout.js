// ========================================
// 운동 관련 JavaScript
// 운동 완료 체크, 운동 기록 저장
// ========================================

// 운동 완료 체크박스 로드
function loadExerciseCheckboxes() {
    const today = new Date().toDateString();
    const checkboxStates = JSON.parse(localStorage.getItem(`exerciseChecks_${today}`) || '{}');
    
    document.querySelectorAll('.exercise-check').forEach(checkbox => {
        const day = checkbox.dataset.day;
        const exercise = checkbox.dataset.exercise;
        const key = `${day}_${exercise}`;
        
        if (checkboxStates[key]) {
            checkbox.checked = true;
        }
        
        // 체크박스 변경 이벤트
        checkbox.addEventListener('change', function() {
            saveExerciseCheck(day, exercise, this.checked);
        });
    });
}

// 운동 완료 상태 저장
function saveExerciseCheck(day, exercise, checked) {
    const today = new Date().toDateString();
    const checkboxStates = JSON.parse(localStorage.getItem(`exerciseChecks_${today}`) || '{}');
    
    const key = `${day}_${exercise}`;
    checkboxStates[key] = checked;
    
    localStorage.setItem(`exerciseChecks_${today}`, JSON.stringify(checkboxStates));
    
    console.log(`${exercise} 체크 상태 저장:`, checked);
}

// 운동 완료 처리
async function completeWorkout(dayType) {
    const today = new Date().toDateString();
    const checkboxStates = JSON.parse(localStorage.getItem(`exerciseChecks_${today}`) || '{}');
    
    // 해당 day의 완료된 운동 개수 확인
    const dayExercises = Object.keys(checkboxStates).filter(key => 
        key.startsWith(dayType) && checkboxStates[key]
    );
    
    if (dayExercises.length === 0) {
        if (confirm('완료된 운동이 없습니다. 그래도 완료하시겠습니까?')) {
            // 계속 진행
        } else {
            return;
        }
    }
    
    const dayNames = {
        'day1': 'Day 1: 상체 집중',
        'day2': 'Day 2: 하체 강화',
        'day3': 'Day 3: 전신 서킷',
        'day4': 'Day 4: 컨디셔닝'
    };
    
    // 운동 로그 생성
    const workoutLog = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        dayType: dayNames[dayType],
        exercisesCompleted: dayExercises,
        durationMinutes: 60,
        notes: ''
    };
    
    // 로컬 스토리지에 저장
    const weeklyWorkouts = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    weeklyWorkouts.push(workoutLog);
    localStorage.setItem('weeklyWorkouts', JSON.stringify(weeklyWorkouts));
    
    // RESTful API에도 저장 시도
    try {
        await saveWorkoutToAPI(workoutLog);
    } catch (error) {
        console.error('Workout API 저장 오류:', error);
    }
    
    // 체크박스 상태 초기화
    localStorage.removeItem(`exerciseChecks_${today}`);
    
    // 모든 체크박스 해제
    document.querySelectorAll(`.exercise-check[data-day="${dayType}"]`).forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // 배지 체크
    checkAchievements();
    
    // 대시보드 업데이트
    updateDashboard();
    
    // 성공 메시지
    showWorkoutCompleteMessage(dayNames[dayType]);
}

// 운동 완료 메시지
function showWorkoutCompleteMessage(dayName) {
    const message = `
        <div style="text-align: center;">
            <div style="font-size: 4rem; margin-bottom: 1rem;">🎉</div>
            <h2 style="margin-bottom: 1rem;">훌륭합니다!</h2>
            <p style="font-size: 1.2rem; margin-bottom: 0.5rem;">${dayName} 완료!</p>
            <p style="color: #757575;">목표를 향해 한 걸음 더 나아갔습니다.</p>
        </div>
    `;
    
    // 커스텀 모달 생성
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.3s ease;
    `;
    
    const content = document.createElement('div');
    content.style.cssText = `
        background: white;
        border-radius: 16px;
        padding: 48px;
        max-width: 500px;
        box-shadow: 0 15px 35px rgba(0,0,0,0.2);
        animation: slideUp 0.3s ease;
    `;
    content.innerHTML = message;
    
    const closeButton = document.createElement('button');
    closeButton.textContent = '확인';
    closeButton.style.cssText = `
        margin-top: 24px;
        padding: 12px 32px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        width: 100%;
    `;
    closeButton.onclick = () => {
        document.body.removeChild(modal);
        navigateToPage('dashboard');
    };
    
    content.appendChild(closeButton);
    modal.appendChild(content);
    document.body.appendChild(modal);
}

// 배지 달성 확인
function checkAchievements() {
    const badges = JSON.parse(localStorage.getItem('badges') || '[]');
    const weeklyWorkouts = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    // 첫 운동 배지
    if (weeklyWorkouts.length === 1 && !badges.includes('first-workout')) {
        badges.push('first-workout');
        showBadgeUnlocked('첫 운동', '첫 운동을 완료하셨습니다!', 'fa-medal');
    }
    
    // 일주일 연속 배지 (연속 7일 확인 필요)
    if (weeklyWorkouts.length >= 7 && !badges.includes('week-streak')) {
        const dates = weeklyWorkouts.map(w => new Date(w.date).toDateString());
        const uniqueDates = [...new Set(dates)];
        if (uniqueDates.length >= 7) {
            badges.push('week-streak');
            showBadgeUnlocked('일주일 연속', '7일 연속 운동하셨습니다!', 'fa-fire');
        }
    }
    
    // 첫 감량 배지
    if (weightLogs.length > 0) {
        const latestWeight = weightLogs[weightLogs.length - 1].weight;
        const weightLoss = userData.startWeight - latestWeight;
        
        if (weightLoss >= 1 && !badges.includes('first-loss')) {
            badges.push('first-loss');
            showBadgeUnlocked('첫 감량', '1kg 감량을 달성하셨습니다!', 'fa-weight');
        }
        
        if (weightLoss >= 5 && !badges.includes('five-kg')) {
            badges.push('five-kg');
            showBadgeUnlocked('5kg 달성', '5kg 감량을 달성하셨습니다!', 'fa-star');
        }
        
        if (weightLoss >= 10 && !badges.includes('goal-achieved')) {
            badges.push('goal-achieved');
            showBadgeUnlocked('목표 달성', '10kg 감량 목표를 달성하셨습니다!', 'fa-crown');
        }
    }
    
    // 식단 마스터 배지
    const uniqueDietDays = [...new Set(dietLogs.map(d => new Date(d.date).toDateString()))];
    if (uniqueDietDays.length >= 30 && !badges.includes('diet-master')) {
        badges.push('diet-master');
        showBadgeUnlocked('식단 마스터', '30일간 식단을 기록하셨습니다!', 'fa-utensils');
    }
    
    localStorage.setItem('badges', JSON.stringify(badges));
}

// 배지 언락 메시지
function showBadgeUnlocked(badgeName, description, icon) {
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeIn 0.3s ease;
    `;
    
    const content = document.createElement('div');
    content.style.cssText = `
        background: white;
        border-radius: 16px;
        padding: 48px;
        max-width: 400px;
        box-shadow: 0 15px 35px rgba(0,0,0,0.2);
        text-align: center;
        animation: slideUp 0.3s ease;
    `;
    
    content.innerHTML = `
        <div style="
            width: 100px;
            height: 100px;
            margin: 0 auto 24px;
            border-radius: 50%;
            background: linear-gradient(135deg, #FF6B35 0%, #E85A2A 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            color: white;
            animation: pulse 1s infinite;
        ">
            <i class="fas ${icon}"></i>
        </div>
        <h2 style="margin-bottom: 12px; font-size: 1.8rem;">🎉 배지 획득!</h2>
        <h3 style="margin-bottom: 8px; color: #FF6B35;">${badgeName}</h3>
        <p style="color: #757575; margin-bottom: 24px;">${description}</p>
        <button onclick="this.parentElement.parentElement.remove()" style="
            padding: 12px 32px;
            background: linear-gradient(135deg, #FF6B35 0%, #E85A2A 100%);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
        ">확인</button>
    `;
    
    modal.appendChild(content);
    document.body.appendChild(modal);
    
    // 3초 후 자동 닫기
    setTimeout(() => {
        if (document.body.contains(modal)) {
            document.body.removeChild(modal);
        }
    }, 5000);
}

// 운동 기록 삭제
function deleteWorkoutLog(logId) {
    if (!confirm('이 운동 기록을 삭제하시겠습니까?')) {
        return;
    }
    
    const weeklyWorkouts = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    const filtered = weeklyWorkouts.filter(log => log.id !== logId);
    localStorage.setItem('weeklyWorkouts', JSON.stringify(filtered));
    
    updateDashboard();
    showNotification('운동 기록이 삭제되었습니다.');
}

// 운동 완료율 계산
function calculateWorkoutCompletion(dayType) {
    const today = new Date().toDateString();
    const checkboxStates = JSON.parse(localStorage.getItem(`exerciseChecks_${today}`) || '{}');
    
    const dayExercises = Object.keys(checkboxStates).filter(key => 
        key.startsWith(dayType)
    );
    
    const completedExercises = dayExercises.filter(key => checkboxStates[key]);
    
    if (dayExercises.length === 0) return 0;
    
    return Math.round((completedExercises.length / dayExercises.length) * 100);
}

// 오늘의 추천 운동 가져오기
function getTodayRecommendedWorkout() {
    const today = new Date().getDay(); // 0-6 (일-토)
    
    // 주 4회 운동: 월,화,수,목 운동, 금,토,일 휴식
    const workoutSchedule = {
        1: 'day1', // 월요일: 상체
        2: 'day2', // 화요일: 하체
        3: 'day3', // 수요일: 전신
        4: 'day4', // 목요일: 컨디셔닝
        5: 'rest', // 금요일: 휴식
        6: 'rest', // 토요일: 휴식
        0: 'rest'  // 일요일: 휴식
    };
    
    return workoutSchedule[today] || 'day1';
}

// 운동 통계 가져오기
function getWorkoutStats() {
    const weeklyWorkouts = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    
    const stats = {
        total: weeklyWorkouts.length,
        thisWeek: 0,
        thisMonth: 0,
        totalMinutes: 0,
        averagePerWeek: 0
    };
    
    const now = new Date();
    const weekStart = getWeekStart();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    
    weeklyWorkouts.forEach(log => {
        const logDate = new Date(log.date);
        
        stats.totalMinutes += log.durationMinutes || 60;
        
        if (logDate >= weekStart) {
            stats.thisWeek++;
        }
        
        if (logDate >= monthStart) {
            stats.thisMonth++;
        }
    });
    
    // 주당 평균 계산 (최근 4주)
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    
    const recentWorkouts = weeklyWorkouts.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= fourWeeksAgo;
    });
    
    stats.averagePerWeek = Math.round(recentWorkouts.length / 4);
    
    return stats;
}