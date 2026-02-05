// ========================================
// 식단 관리 JavaScript
// 칼로리 추적, 식사 기록 관리
// ========================================

// 오늘의 식단 로그 로드
function loadTodayDietLogs() {
    const today = new Date().toDateString();
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    const todayLogs = dietLogs.filter(log => {
        const logDate = new Date(log.date).toDateString();
        return logDate === today;
    });
    
    // 칼로리 원형 차트 업데이트
    updateCalorieCircle(todayLogs);
    
    // 매크로 바 업데이트
    updateMacroBars(todayLogs);
    
    // 식사 목록 표시
    displayMealsList(todayLogs);
}

// 칼로리 원형 차트 업데이트
function updateCalorieCircle(todayLogs) {
    const totalCalories = todayLogs.reduce((sum, log) => sum + log.calories, 0);
    const targetCalories = 1900;
    const percentage = Math.min(100, (totalCalories / targetCalories) * 100);
    
    // SVG 원형 차트 업데이트
    const circle = document.getElementById('calorie-circle-progress');
    const circumference = 534; // 2 * PI * 85
    const offset = circumference - (circumference * percentage / 100);
    
    circle.style.strokeDashoffset = offset;
    
    // 색상 변경 (목표 초과 시 빨간색)
    if (percentage > 100) {
        circle.style.stroke = '#F44336';
    } else if (percentage > 90) {
        circle.style.stroke = '#FFC107';
    } else {
        circle.style.stroke = '#4CAF50';
    }
    
    // 텍스트 업데이트
    document.getElementById('total-calories-today').textContent = totalCalories;
}

// 매크로 영양소 바 업데이트
function updateMacroBars(todayLogs) {
    const totalProtein = todayLogs.reduce((sum, log) => sum + (log.protein || 0), 0);
    const totalCarbs = todayLogs.reduce((sum, log) => sum + (log.carbs || 0), 0);
    const totalFat = todayLogs.reduce((sum, log) => sum + (log.fat || 0), 0);
    
    // 목표값 (1900 kcal 기준)
    const targetProtein = 143; // 30% * 1900 / 4
    const targetCarbs = 190;   // 40% * 1900 / 4
    const targetFat = 63;      // 30% * 1900 / 9
    
    // 단백질 바
    const proteinPercentage = Math.min(100, (totalProtein / targetProtein) * 100);
    document.getElementById('protein-bar').style.width = `${proteinPercentage}%`;
    document.getElementById('total-protein').textContent = Math.round(totalProtein);
    
    // 탄수화물 바
    const carbsPercentage = Math.min(100, (totalCarbs / targetCarbs) * 100);
    document.getElementById('carbs-bar').style.width = `${carbsPercentage}%`;
    document.getElementById('total-carbs').textContent = Math.round(totalCarbs);
    
    // 지방 바
    const fatPercentage = Math.min(100, (totalFat / targetFat) * 100);
    document.getElementById('fat-bar').style.width = `${fatPercentage}%`;
    document.getElementById('total-fat').textContent = Math.round(totalFat);
}

// 식사 목록 표시
function displayMealsList(todayLogs) {
    const mealsList = document.getElementById('meals-log-list');
    
    if (todayLogs.length === 0) {
        mealsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-utensils"></i>
                <p>오늘 기록된 식사가 없습니다.</p>
                <p class="empty-detail">식사를 기록하여 칼로리를 관리하세요!</p>
            </div>
        `;
        return;
    }
    
    // 최신순으로 정렬
    todayLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    mealsList.innerHTML = todayLogs.map(log => {
        const mealTypeKorean = getMealTypeKorean(log.mealType);
        const mealIcon = getMealIcon(log.mealType);
        const time = new Date(log.date).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        return `
            <div class="meal-item">
                <div class="meal-info">
                    <h4>
                        <i class="fas ${mealIcon}" style="color: #FF6B35; margin-right: 8px;"></i>
                        ${mealTypeKorean} (${time})
                    </h4>
                    <p class="meal-description">${log.foodDescription}</p>
                    <div class="meal-macros">
                        <span><i class="fas fa-drumstick-bite"></i> 단백질 ${log.protein || 0}g</span>
                        <span><i class="fas fa-bread-slice"></i> 탄수화물 ${log.carbs || 0}g</span>
                        <span><i class="fas fa-cheese"></i> 지방 ${log.fat || 0}g</span>
                    </div>
                </div>
                <div class="meal-calories">
                    ${log.calories} kcal
                </div>
                <button class="btn-icon" onclick="deleteMealLog('${log.id}')" title="삭제">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
    }).join('');
}

// 식사 타입별 아이콘
function getMealIcon(mealType) {
    const icons = {
        'breakfast': 'fa-coffee',
        'lunch': 'fa-hamburger',
        'dinner': 'fa-pizza-slice',
        'snack': 'fa-cookie'
    };
    return icons[mealType] || 'fa-utensils';
}

// 식사 기록 삭제
function deleteMealLog(logId) {
    if (!confirm('이 식사 기록을 삭제하시겠습니까?')) {
        return;
    }
    
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    const filtered = dietLogs.filter(log => log.id !== logId);
    localStorage.setItem('dietLogs', JSON.stringify(filtered));
    
    // 페이지 업데이트
    loadTodayDietLogs();
    updateDashboard();
    
    showNotification('식사 기록이 삭제되었습니다.');
}

// 식단 통계 가져오기
function getDietStats() {
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    const stats = {
        totalLogs: dietLogs.length,
        averageCalories: 0,
        averageProtein: 0,
        averageCarbs: 0,
        averageFat: 0,
        bestDay: null,
        streakDays: 0
    };
    
    if (dietLogs.length === 0) {
        return stats;
    }
    
    // 일별로 그룹화
    const dayGroups = {};
    dietLogs.forEach(log => {
        const day = new Date(log.date).toDateString();
        if (!dayGroups[day]) {
            dayGroups[day] = [];
        }
        dayGroups[day].push(log);
    });
    
    // 일별 칼로리 계산
    const dailyCalories = {};
    Object.keys(dayGroups).forEach(day => {
        const dayTotal = dayGroups[day].reduce((sum, log) => sum + log.calories, 0);
        dailyCalories[day] = dayTotal;
    });
    
    // 평균 계산
    const days = Object.keys(dayGroups).length;
    const totalCalories = Object.values(dailyCalories).reduce((sum, cal) => sum + cal, 0);
    const totalProtein = dietLogs.reduce((sum, log) => sum + (log.protein || 0), 0);
    const totalCarbs = dietLogs.reduce((sum, log) => sum + (log.carbs || 0), 0);
    const totalFat = dietLogs.reduce((sum, log) => sum + (log.fat || 0), 0);
    
    stats.averageCalories = Math.round(totalCalories / days);
    stats.averageProtein = Math.round(totalProtein / days);
    stats.averageCarbs = Math.round(totalCarbs / days);
    stats.averageFat = Math.round(totalFat / days);
    
    // 목표에 가장 가까운 날 찾기
    const targetCalories = 1900;
    let closestDay = null;
    let closestDiff = Infinity;
    
    Object.entries(dailyCalories).forEach(([day, calories]) => {
        const diff = Math.abs(calories - targetCalories);
        if (diff < closestDiff) {
            closestDiff = diff;
            closestDay = day;
        }
    });
    
    stats.bestDay = closestDay;
    
    // 연속 기록 일수 계산
    const sortedDays = Object.keys(dayGroups).sort((a, b) => new Date(b) - new Date(a));
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (let day of sortedDays) {
        const dayDate = new Date(day);
        dayDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.floor((currentDate - dayDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === streak) {
            streak++;
        } else {
            break;
        }
    }
    
    stats.streakDays = streak;
    
    return stats;
}

// 주간 식단 요약
function getWeeklySummary() {
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    const weekStart = getWeekStart();
    
    const weeklyLogs = dietLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= weekStart;
    });
    
    const summary = {
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        daysLogged: 0,
        averageDaily: 0
    };
    
    if (weeklyLogs.length === 0) {
        return summary;
    }
    
    // 일별 그룹화
    const dayGroups = {};
    weeklyLogs.forEach(log => {
        const day = new Date(log.date).toDateString();
        if (!dayGroups[day]) {
            dayGroups[day] = [];
        }
        dayGroups[day].push(log);
    });
    
    summary.daysLogged = Object.keys(dayGroups).length;
    
    weeklyLogs.forEach(log => {
        summary.totalCalories += log.calories;
        summary.totalProtein += log.protein || 0;
        summary.totalCarbs += log.carbs || 0;
        summary.totalFat += log.fat || 0;
    });
    
    summary.averageDaily = Math.round(summary.totalCalories / summary.daysLogged);
    
    return summary;
}

// 칼로리 목표 조정 제안
function suggestCalorieAdjustment() {
    const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
    
    if (weightLogs.length < 2) {
        return {
            suggestion: 'maintain',
            message: '체중 기록이 충분하지 않습니다. 현재 목표를 유지하세요.'
        };
    }
    
    // 최근 2주간 체중 변화 확인
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    
    const recentLogs = weightLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= twoWeeksAgo;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (recentLogs.length < 2) {
        return {
            suggestion: 'maintain',
            message: '최근 체중 기록이 부족합니다.'
        };
    }
    
    const firstWeight = recentLogs[0].weight;
    const lastWeight = recentLogs[recentLogs.length - 1].weight;
    const weightChange = firstWeight - lastWeight;
    const weeksElapsed = (new Date(recentLogs[recentLogs.length - 1].date) - new Date(recentLogs[0].date)) / (1000 * 60 * 60 * 24 * 7);
    const weeklyChange = weightChange / weeksElapsed;
    
    // 이상적인 주간 감량: 0.5-1kg
    if (weeklyChange < 0.3) {
        return {
            suggestion: 'decrease',
            message: '체중 감소가 느립니다. 칼로리를 하루 200kcal 줄이는 것을 고려해보세요.',
            newTarget: 1700
        };
    } else if (weeklyChange > 1.2) {
        return {
            suggestion: 'increase',
            message: '체중 감소가 너무 빠릅니다. 칼로리를 하루 200kcal 늘리는 것을 고려해보세요.',
            newTarget: 2100
        };
    } else {
        return {
            suggestion: 'maintain',
            message: '훌륭합니다! 현재 속도가 이상적입니다. 현재 목표를 유지하세요.',
            newTarget: 1900
        };
    }
}

// 식사 시간 분석
function analyzeMealTiming() {
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    const timeDistribution = {
        morning: 0,    // 6-11
        lunch: 0,      // 11-15
        afternoon: 0,  // 15-18
        dinner: 0,     // 18-21
        late: 0        // 21-6
    };
    
    dietLogs.forEach(log => {
        const hour = new Date(log.date).getHours();
        
        if (hour >= 6 && hour < 11) timeDistribution.morning += log.calories;
        else if (hour >= 11 && hour < 15) timeDistribution.lunch += log.calories;
        else if (hour >= 15 && hour < 18) timeDistribution.afternoon += log.calories;
        else if (hour >= 18 && hour < 21) timeDistribution.dinner += log.calories;
        else timeDistribution.late += log.calories;
    });
    
    const total = Object.values(timeDistribution).reduce((sum, cal) => sum + cal, 0);
    
    if (total === 0) {
        return null;
    }
    
    const percentages = {};
    Object.keys(timeDistribution).forEach(key => {
        percentages[key] = Math.round((timeDistribution[key] / total) * 100);
    });
    
    // 야식 비율이 15% 이상이면 경고
    let warning = null;
    if (percentages.late > 15) {
        warning = '야식 섭취가 많습니다. 저녁 7시 이후 섭취를 줄여보세요.';
    }
    
    return {
        distribution: percentages,
        warning: warning
    };
}

// 간단한 칼로리 계산기 (음식별 대략적인 칼로리)
const commonFoods = {
    // 밥류
    '현미밥 1공기': { calories: 300, protein: 6, carbs: 65, fat: 2 },
    '백미밥 1공기': { calories: 310, protein: 5, carbs: 70, fat: 1 },
    
    // 단백질
    '닭가슴살 100g': { calories: 110, protein: 23, carbs: 0, fat: 1 },
    '계란 1개': { calories: 70, protein: 6, carbs: 1, fat: 5 },
    '두부 1/2모': { calories: 80, protein: 8, carbs: 2, fat: 4 },
    
    // 채소
    '샐러드 1그릇': { calories: 50, protein: 2, carbs: 10, fat: 1 },
    '브로콜리 1컵': { calories: 30, protein: 3, carbs: 6, fat: 0 },
    
    // 과일
    '바나나 1개': { calories: 90, protein: 1, carbs: 23, fat: 0 },
    '사과 1개': { calories: 95, protein: 0, carbs: 25, fat: 0 },
    
    // 간식
    '아몬드 30g': { calories: 170, protein: 6, carbs: 6, fat: 15 },
    '요거트 1개': { calories: 100, protein: 5, carbs: 15, fat: 2 }
};

function searchCommonFood(query) {
    const results = [];
    const lowerQuery = query.toLowerCase();
    
    Object.entries(commonFoods).forEach(([name, nutrition]) => {
        if (name.toLowerCase().includes(lowerQuery)) {
            results.push({
                name: name,
                ...nutrition
            });
        }
    });
    
    return results;
}