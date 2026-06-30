// 1. የዛሬ ቀን አቀናባበር
const dateSpan = document.getElementById('current-date');
const today = new Date();
const options = { year: 'numeric', month: 'long', day: 'numeric' };
const dateKey = today.toLocaleDateString('en-US', options);
if (dateSpan) dateSpan.textContent = dateKey;

// -------------------------------------------------------------
// 📑 ሀ. የዛሬ ገጽ ላይ ብቻ የሚሰራ ኮድ (index.html)
// -------------------------------------------------------------
if (document.getElementById('student-table-body')) {
    const classSelect = document.getElementById('class-select');
    const studentForm = document.getElementById('student-form');
    const studentTableBody = document.getElementById('student-table-body');
    const presentCountSpan = document.getElementById('present-count');
    const absentCountSpan = document.getElementById('absent-count');
    const totalStudentsSpan = document.getElementById('total-students');
    const formTitle = document.getElementById('form-title');

    // ከክፍል መምረጫው ላይ አሁን የተመረጠውን ክፍል መውሰጃ
    let currentClass = classSelect.value;

    // ለአሁኑ ክፍል ብቻ ዳታ መጫኛ ፈንክሽን
    function getSelectedClassData() {
        let allStudents = JSON.parse(localStorage.getItem('school-students')) || {};
        let studentsList = allStudents[currentClass] || [];
        
        let allAttendance = JSON.parse(localStorage.getItem(`attendance-${dateKey}`)) || {};
        let classAttendance = allAttendance[currentClass] || {};

        return { studentsList, classAttendance, allStudents, allAttendance };
    }

    function updateSummary() {
        const { studentsList, classAttendance } = getSelectedClassData();
        let presentCount = 0;
        let absentCount = 0;

        studentsList.forEach(student => {
            if (classAttendance[student.id] === 'present') presentCount++;
            if (classAttendance[student.id] === 'absent') absentCount++;
        });

        totalStudentsSpan.textContent = studentsList.length;
        presentCountSpan.textContent = presentCount;
        absentCountSpan.textContent = absentCount;
    }

    function renderStudents() {
        studentTableBody.innerHTML = '';
        const { studentsList, classAttendance, allStudents, allAttendance } = getSelectedClassData();
        formTitle.textContent = `ወደ ${classSelect.options[classSelect.selectedIndex].text} ተማሪ ጨምር`;

        studentsList.forEach(student => {
            const row = document.createElement('tr');
            const currentStatus = classAttendance[student.id] || 'not-marked';

            row.innerHTML = `
                <td><strong>${student.name}</strong></td>
                <td>${student.id}</td>
                <td>
                    <button class="btn btn-present ${currentStatus === 'present' ? 'active-present' : ''}">Present</button>
                    <button class="btn btn-absent ${currentStatus === 'absent' ? 'active-absent' : ''}">Absent</button>
                </td>
                <td><button class="btn-delete">🗑️</button></td>
            `;

            row.querySelector('.btn-present').addEventListener('click', () => {
                allAttendance[currentClass] = allAttendance[currentClass] || {};
                allAttendance[currentClass][student.id] = 'present';
                localStorage.setItem(`attendance-${dateKey}`, JSON.stringify(allAttendance));
                renderStudents();
            });

            row.querySelector('.btn-absent').addEventListener('click', () => {
                allAttendance[currentClass] = allAttendance[currentClass] || {};
                allAttendance[currentClass][student.id] = 'absent';
                localStorage.setItem(`attendance-${dateKey}`, JSON.stringify(allAttendance));
                renderStudents();
            });

            row.querySelector('.btn-delete').addEventListener('click', () => {
                if(confirm(`${student.name} ይሠረዝ?`)) {
                    allStudents[currentClass] = studentsList.filter(s => s.id !== student.id);
                    if (allAttendance[currentClass]) delete allAttendance[currentClass][student.id];
                    
                    localStorage.setItem('school-students', JSON.stringify(allStudents));
                    localStorage.setItem(`attendance-${dateKey}`, JSON.stringify(allAttendance));
                    renderStudents();
                }
            });

            studentTableBody.appendChild(row);
        });
        updateSummary();
    }

    // መምረጫው ሲቀየር ገጹን በራሱ አድስ
    classSelect.addEventListener('change', () => {
        currentClass = classSelect.value;
        renderStudents();
    });

    studentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('student-name');
        const idInput = document.getElementById('student-id');
        const { studentsList, allStudents } = getSelectedClassData();

        if (studentsList.some(s => s.id === idInput.value)) {
            alert('ይህ መታወቂያ (ID) በዚህ ክፍል ውስጥ አስቀድሞ አለ!');
            return;
        }

        allStudents[currentClass] = allStudents[currentClass] || [];
        allStudents[currentClass].push({ name: nameInput.value, id: idInput.value });
        localStorage.setItem('school-students', JSON.stringify(allStudents));
        
        nameInput.value = ''; idInput.value = '';
        renderStudents();
    });

    document.getElementById('save-btn').addEventListener('click', () => {
        alert(`${classSelect.options[classSelect.selectedIndex].text} የዛሬ መረጃ በዳሽቦርዱ ላይ ጸንቷል!`);
    });

    renderStudents();
}

// -------------------------------------------------------------
// 📑 ለ. የታሪክ ገጽ ላይ ብቻ የሚሰራ ኮድ (history.html)
// -------------------------------------------------------------
if (document.getElementById('history-table-body')) {
    const historyDateInput = document.getElementById('history-date');
    const historyClassSelect = document.getElementById('history-class-select');
    const viewHistoryBtn = document.getElementById('view-history-btn');
    const historyTableBody = document.getElementById('history-table-body');
    const noHistoryMsg = document.getElementById('no-history-msg');
    const historyReportBox = document.getElementById('history-report-box');
    const historyPercentage = document.getElementById('history-percentage');

    historyDateInput.value = today.toISOString().split('T');

    viewHistoryBtn.addEventListener('click', () => {
        if (!historyDateInput.value) return;
        
        const selectedClass = historyClassSelect.value;
        const selectedDate = new Date(historyDateInput.value);
        const filterKey = selectedDate.toLocaleDateString('en-US', options);
        
        // ዳታዎችን መፈለግ
        const allStudents = JSON.parse(localStorage.getItem('school-students')) || {};
        const classStudents = allStudents[selectedClass] || [];

        const allAttendance = JSON.parse(localStorage.getItem(`attendance-${filterKey}`)) || {};
        const savedHistory = allAttendance[selectedClass];

        historyTableBody.innerHTML = '';

        if (savedHistory && Object.keys(savedHistory).length > 0 && classStudents.length > 0) {
            historyReportBox.style.display = 'block';
            noHistoryMsg.style.display = 'none';

            let presentInHistory = 0;
            let totalInHistory = 0;

            classStudents.forEach(student => {
                const status = savedHistory[student.id] || 'not-marked';
                let statusHTML = '';
                totalInHistory++;

                if (status === 'present') {
                    statusHTML = '<span style="color:var(--success-color); font-weight:bold;">🟢 Present</span>';
                    presentInHistory++;
                } else if (status === 'absent') {
                    statusHTML = '<span style="color:var(--danger-color); font-weight:bold;">🔴 Absent</span>';
                } else {
                    statusHTML = '<span style="color:#64748b;">➖ ያልተመዘገበ</span>';
                }

                const row = document.createElement('tr');
                row.innerHTML = `<td>${student.name}</td><td>${student.id}</td><td>${statusHTML}</td>`;
                historyTableBody.appendChild(row);
            });

            const rate = totalInHistory > 0 ? Math.round((presentInHistory / totalInHistory) * 100) : 0;
            historyPercentage.textContent = `${rate}% የተማሪ መገኘት`;

        } else {
            historyReportBox.style.display = 'none';
            noHistoryMsg.style.display = 'block';
        }
    });
}
