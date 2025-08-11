document.addEventListener('DOMContentLoaded', () => {
    const activityForm = document.getElementById('activity-form');
    const activityList = document.getElementById('activity-list');
    const totalDuration = document.getElementById('total-duration');
    const totalCalories = document.getElementById('total-calories');
    const exerciseNameSelect = document.getElementById('exercise-name');
    const subcategorySelect = document.getElementById('subcategory');
    const durationSelect = document.getElementById('duration');
    const completeSessionBtn = document.getElementById('complete-session');
    const toast = document.getElementById('toast');
    const ctx = document.getElementById('activity-chart').getContext('2d');
    const themeToggle = document.getElementById('checkbox');

    let activities = JSON.parse(localStorage.getItem('activities')) || [];
    let activityChart;

    const subcategories = {
        Running: ['Sprint', 'Jogging', 'Marathon', 'Trail Running', 'Treadmill'],
        Cycling: ['Road Cycling', 'Mountain Biking', 'Indoor Cycling', 'BMX', 'Time Trial'],
        Swimming: ['Freestyle', 'Breaststroke', 'Butterfly', 'Backstroke', 'Open Water'],
        Weightlifting: ['Squats', 'Deadlift', 'Bench Press', 'Bicep Curls', 'Shoulder Press'],
        Yoga: ['Hatha', 'Vinyasa', 'Ashtanga', 'Yin', 'Power Yoga']
    };

    const calorieRates = {
        Running: { base: 10, Sprint: 5, Jogging: 2, Marathon: 1, 'Trail Running': 3, Treadmill: 0 },
        Cycling: { base: 8, 'Road Cycling': 2, 'Mountain Biking': 4, 'Indoor Cycling': 1, BMX: 3, 'Time Trial': 5 },
        Swimming: { base: 12, Freestyle: 3, Breaststroke: 2, Butterfly: 5, Backstroke: 2, 'Open Water': 4 },
        Weightlifting: { base: 6, Squats: 4, Deadlift: 5, 'Bench Press': 3, 'Bicep Curls': 2, 'Shoulder Press': 3 },
        Yoga: { base: 4, Hatha: 1, Vinyasa: 2, Ashtanga: 3, Yin: 0.5, 'Power Yoga': 4 }
    };

    const populateSubcategories = () => {
        const selectedExercise = exerciseNameSelect.value;
        subcategorySelect.innerHTML = '<option value="">--Select Subcategory--</option>';
        if (selectedExercise && subcategories[selectedExercise]) {
            subcategories[selectedExercise].forEach(sub => {
                const option = document.createElement('option');
                option.value = sub;
                option.textContent = sub;
                subcategorySelect.appendChild(option);
            });
        }
    };

    exerciseNameSelect.addEventListener('change', populateSubcategories);

    const showToast = (message) => {
        toast.textContent = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    const updateChart = () => {
        const activityData = activities.reduce((acc, activity) => {
            const key = `${activity.name} (${activity.subcategory})`;
            if (!acc[key]) {
                acc[key] = 0;
            }
            acc[key] += activity.calories;
            return acc;
        }, {});

        const chartData = {
            labels: Object.keys(activityData),
            datasets: [{
                label: 'Calories Burned',
                data: Object.values(activityData),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                    'rgba(255, 159, 64, 0.7)'
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)'
                ],
                borderWidth: 1
            }]
        };

        if (activityChart) {
            activityChart.data = chartData;
            activityChart.update();
        } else {
            activityChart = new Chart(ctx, {
                type: 'doughnut',
                data: chartData,
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        },
                        title: {
                            display: true,
                            text: 'Calorie Breakdown by Activity'
                        }
                    }
                },
            });
        }
    };

    const renderActivities = () => {
        activityList.innerHTML = '';
        let durationSum = 0;
        let caloriesSum = 0;

        activities.forEach(activity => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${activity.name} (${activity.subcategory})</span>
                <span>${activity.duration} min</span>
                <span>${activity.calories} kcal</span>
            `;
            activityList.appendChild(li);
            durationSum += activity.duration;
            caloriesSum += activity.calories;
        });

        totalDuration.textContent = durationSum;
        totalCalories.textContent = caloriesSum;
        updateChart();
    };

    activityForm.addEventListener('submit', e => {
        e.preventDefault();

        const exerciseName = exerciseNameSelect.value;
        const subcategory = subcategorySelect.value;
        const duration = parseInt(durationSelect.value);
        
        if (exerciseName && subcategory && duration > 0) {
            const baseCalories = calorieRates[exerciseName].base;
            const subcategoryCalories = calorieRates[exerciseName][subcategory];
            const calories = (baseCalories + subcategoryCalories) * duration;

            const newActivity = {
                name: exerciseName,
                subcategory: subcategory,
                duration,
                calories
            };
            activities.push(newActivity);
            localStorage.setItem('activities', JSON.stringify(activities));
            renderActivities();
            activityForm.reset();
            populateSubcategories();
        }
    });

    completeSessionBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to complete this session? This will clear all activities.')) {
            activities = [];
            localStorage.setItem('activities', JSON.stringify(activities));
            renderActivities();
            showToast('Session completed successfully.');
        }
    });

    const switchTheme = (e) => {
        if (e.target.checked) {
            document.body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark');
        } else {
            document.body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    };

    themeToggle.addEventListener('change', switchTheme);

    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.body.classList.toggle('dark-mode', currentTheme === 'dark');
        themeToggle.checked = currentTheme === 'dark';
    }

    populateSubcategories();
    renderActivities();
});
