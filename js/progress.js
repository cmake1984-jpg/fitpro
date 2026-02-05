// ========================================
// 진행 상황 JavaScript
// Chart.js를 사용한 데이터 시각화
// ========================================

let weightChart = null;
let workoutChart = null;
let calorieChart = null;

// 진행 상황 차트 로드
function loadProgressCharts() {
    // 통계 카드 업데이트
    updateStatsCards();
    
    // 체중 차트
    renderWeightChart();
    
    // 운동 완료 차트
    renderWorkoutChart();
    
    // 칼로리 차트
    renderCalorieChart();
    
    // 배지 업데이트
    updateBadges();
}

// 통계 카드 업데이트
function updateStatsCards() {
    document.getElementById('stats-current-weight').textContent = `${userData.currentWeight.toFixed(1)} kg`;
    
    const weightLoss = userData.startWeight - userData.currentWeight;
    document.getElementById('stats-weight-loss').textContent = `${weightLoss.toFixed(1)} kg`;
}

// 체중 변화 차트
function renderWeightChart() {
    const ctx = document.getElementById('weightChart');
    if (!ctx) return;
    
    const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
    
    // 시작 체중 추가
    const allWeights = [
        { date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), weight: userData.startWeight },
        ...weightLogs.map(log => ({ date: new Date(log.date), weight: log.weight }))
    ];
    
    // 날짜순 정렬
    allWeights.sort((a, b) => a.date - b.date);
    
    const labels = allWeights.map(log => {
        return log.date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
    });
    
    const data = allWeights.map(log => log.weight);
    
    // 목표 체중 라인 데이터
    const targetLine = new Array(labels.length).fill(userData.targetWeight);
    
    // 기존 차트 제거
    if (weightChart) {
        weightChart.destroy();
    }
    
    weightChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '체중',
                    data: data,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#667eea',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                },
                {
                    label: '목표 체중',
                    data: targetLine,
                    borderColor: '#4CAF50',
                    backgroundColor: 'rgba(76, 175, 80, 0.05)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Noto Sans KR',
                            size: 12
                        },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        family: 'Noto Sans KR',
                        size: 14
                    },
                    bodyFont: {
                        family: 'Noto Sans KR',
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + context.parsed.y.toFixed(1) + 'kg';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: Math.floor(userData.targetWeight - 5),
                    max: Math.ceil(userData.startWeight + 5),
                    ticks: {
                        callback: function(value) {
                            return value + 'kg';
                        },
                        font: {
                            family: 'Noto Sans KR',
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        font: {
                            family: 'Noto Sans KR',
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// 운동 완료 차트
function renderWorkoutChart() {
    const ctx = document.getElementById('workoutChart');
    if (!ctx) return;
    
    const weeklyWorkouts = JSON.parse(localStorage.getItem('weeklyWorkouts') || '[]');
    
    // 운동 타입별 카운트
    const workoutCounts = {
        'Day 1: 상체 집중': 0,
        'Day 2: 하체 강화': 0,
        'Day 3: 전신 서킷': 0,
        'Day 4: 컨디셔닝': 0
    };
    
    weeklyWorkouts.forEach(log => {
        if (workoutCounts.hasOwnProperty(log.dayType)) {
            workoutCounts[log.dayType]++;
        }
    });
    
    // 기존 차트 제거
    if (workoutChart) {
        workoutChart.destroy();
    }
    
    workoutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(workoutCounts),
            datasets: [{
                data: Object.values(workoutCounts),
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(245, 87, 108, 0.8)',
                    'rgba(78, 205, 196, 0.8)',
                    'rgba(255, 193, 7, 0.8)'
                ],
                borderColor: '#fff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        font: {
                            family: 'Noto Sans KR',
                            size: 12
                        },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        family: 'Noto Sans KR',
                        size: 14
                    },
                    bodyFont: {
                        family: 'Noto Sans KR',
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '회';
                        }
                    }
                }
            }
        }
    });
}

// 칼로리 추이 차트
function renderCalorieChart() {
    const ctx = document.getElementById('calorieChart');
    if (!ctx) return;
    
    const dietLogs = JSON.parse(localStorage.getItem('dietLogs') || '[]');
    
    // 최근 14일 데이터
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    
    // 일별 칼로리 합산
    const dailyCalories = {};
    dietLogs.forEach(log => {
        const logDate = new Date(log.date);
        if (logDate >= fourteenDaysAgo) {
            const dateKey = logDate.toDateString();
            if (!dailyCalories[dateKey]) {
                dailyCalories[dateKey] = 0;
            }
            dailyCalories[dateKey] += log.calories;
        }
    });
    
    // 최근 14일 라벨 생성 (데이터 없어도 표시)
    const labels = [];
    const data = [];
    const targetLine = [];
    
    for (let i = 13; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateKey = date.toDateString();
        
        labels.push(date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }));
        data.push(dailyCalories[dateKey] || 0);
        targetLine.push(1900);
    }
    
    // 기존 차트 제거
    if (calorieChart) {
        calorieChart.destroy();
    }
    
    calorieChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: '섭취 칼로리',
                    data: data,
                    backgroundColor: data.map(cal => {
                        if (cal === 0) return 'rgba(189, 189, 189, 0.3)';
                        if (cal > 2100) return 'rgba(244, 67, 54, 0.7)';
                        if (cal > 1900) return 'rgba(255, 193, 7, 0.7)';
                        return 'rgba(76, 175, 80, 0.7)';
                    }),
                    borderColor: data.map(cal => {
                        if (cal === 0) return 'rgba(189, 189, 189, 0.5)';
                        if (cal > 2100) return '#F44336';
                        if (cal > 1900) return '#FFC107';
                        return '#4CAF50';
                    }),
                    borderWidth: 2,
                    borderRadius: 6
                },
                {
                    label: '목표 칼로리',
                    data: targetLine,
                    type: 'line',
                    borderColor: '#FF6B35',
                    backgroundColor: 'rgba(255, 107, 53, 0.1)',
                    borderWidth: 2,
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        font: {
                            family: 'Noto Sans KR',
                            size: 12
                        },
                        padding: 15,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        family: 'Noto Sans KR',
                        size: 14
                    },
                    bodyFont: {
                        family: 'Noto Sans KR',
                        size: 13
                    },
                    callbacks: {
                        label: function(context) {
                            if (context.dataset.label === '목표 칼로리') {
                                return '목표: ' + context.parsed.y + 'kcal';
                            }
                            const value = context.parsed.y;
                            if (value === 0) return '기록 없음';
                            const diff = value - 1900;
                            const diffText = diff > 0 ? `+${diff}` : `${diff}`;
                            return `섭취: ${value}kcal (${diffText}kcal)`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 2500,
                    ticks: {
                        callback: function(value) {
                            return value + 'kcal';
                        },
                        font: {
                            family: 'Noto Sans KR',
                            size: 11
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    ticks: {
                        font: {
                            family: 'Noto Sans KR',
                            size: 11
                        }
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// 배지 업데이트
function updateBadges() {
    const badges = JSON.parse(localStorage.getItem('badges') || '[]');
    const badgeElements = document.querySelectorAll('.badge-item');
    
    const badgeMap = {
        'first-workout': 0,
        'week-streak': 1,
        'first-loss': 2,
        'five-kg': 3,
        'goal-achieved': 4,
        'diet-master': 5
    };
    
    badges.forEach(badge => {
        const index = badgeMap[badge];
        if (index !== undefined && badgeElements[index]) {
            badgeElements[index].classList.remove('locked');
            badgeElements[index].classList.add('unlocked');
        }
    });
}

// 진행 상황 요약 생성
function generateProgressSummary() {
    const weightLoss = userData.startWeight - userData.currentWeight;
    const progress = Math.max(0, Math.min(100, (weightLoss / (userData.startWeight - userData.targetWeight)) * 100));
    
    const workoutStats = getWorkoutStats();
    const dietStats = getDietStats();
    
    const summary = {
        weight: {
            start: userData.startWeight,
            current: userData.currentWeight,
            target: userData.targetWeight,
            loss: weightLoss,
            progress: progress,
            remaining: userData.currentWeight - userData.targetWeight
        },
        workouts: {
            total: workoutStats.total,
            thisWeek: workoutStats.thisWeek,
            thisMonth: workoutStats.thisMonth,
            averagePerWeek: workoutStats.averagePerWeek,
            totalMinutes: workoutStats.totalMinutes
        },
        diet: {
            totalLogs: dietStats.totalLogs,
            averageCalories: dietStats.averageCalories,
            streakDays: dietStats.streakDays
        }
    };
    
    return summary;
}

// 주간 리포트 생성
function generateWeeklyReport() {
    const summary = generateProgressSummary();
    const weekStart = getWeekStart();
    const weekEnd = new Date();
    
    const report = `
        === 주간 피트니스 리포트 ===
        기간: ${weekStart.toLocaleDateString('ko-KR')} - ${weekEnd.toLocaleDateString('ko-KR')}
        
        📊 체중 변화
        - 현재 체중: ${summary.weight.current.toFixed(1)}kg
        - 총 감량: ${summary.weight.loss.toFixed(1)}kg
        - 진행률: ${summary.weight.progress.toFixed(0)}%
        - 목표까지: ${summary.weight.remaining.toFixed(1)}kg
        
        💪 운동 현황
        - 이번 주 운동: ${summary.workouts.thisWeek}회
        - 총 운동 횟수: ${summary.workouts.total}회
        - 주당 평균: ${summary.workouts.averagePerWeek}회
        - 총 운동 시간: ${summary.workouts.totalMinutes}분
        
        🍽️ 식단 관리
        - 평균 칼로리: ${summary.diet.averageCalories}kcal
        - 연속 기록: ${summary.diet.streakDays}일
        
        계속 이렇게 하면 목표 달성이 가능합니다! 💪
    `;
    
    return report;
}

// 목표 달성 예상 날짜 계산
function estimateGoalDate() {
    const weightLogs = JSON.parse(localStorage.getItem('weightLogs') || '[]');
    
    if (weightLogs.length < 2) {
        return null;
    }
    
    // 최근 4주간 평균 주간 감량 계산
    const fourWeeksAgo = new Date();
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    
    const recentLogs = weightLogs.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= fourWeeksAgo;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
    
    if (recentLogs.length < 2) {
        return null;
    }
    
    const firstWeight = recentLogs[0].weight;
    const lastWeight = recentLogs[recentLogs.length - 1].weight;
    const weightChange = firstWeight - lastWeight;
    const daysElapsed = (new Date(recentLogs[recentLogs.length - 1].date) - new Date(recentLogs[0].date)) / (1000 * 60 * 60 * 24);
    
    if (daysElapsed === 0 || weightChange <= 0) {
        return null;
    }
    
    const dailyLossRate = weightChange / daysElapsed;
    const remainingWeight = userData.currentWeight - userData.targetWeight;
    const daysToGoal = Math.ceil(remainingWeight / dailyLossRate);
    
    const goalDate = new Date();
    goalDate.setDate(goalDate.getDate() + daysToGoal);
    
    return {
        date: goalDate,
        daysRemaining: daysToGoal,
        weeklyLossRate: (dailyLossRate * 7).toFixed(2)
    };
}

// PDF 리포트 생성 (텍스트 버전)
function exportProgressReport() {
    const report = generateWeeklyReport();
    const estimate = estimateGoalDate();
    
    let fullReport = report;
    
    if (estimate) {
        fullReport += `\n\n🎯 목표 달성 예상\n`;
        fullReport += `- 예상 날짜: ${estimate.date.toLocaleDateString('ko-KR')}\n`;
        fullReport += `- 남은 기간: 약 ${estimate.daysRemaining}일\n`;
        fullReport += `- 주간 감량 속도: ${estimate.weeklyLossRate}kg/주\n`;
    }
    
    // 텍스트 파일로 다운로드
    const blob = new Blob([fullReport], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fitness_report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('리포트가 다운로드되었습니다! 📄');
}