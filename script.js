// 初始化数据
function init() {
  if (!localStorage.getItem('tasks')) {
    localStorage.setItem('tasks', JSON.stringify([]));
  }
}

init();

let currentUser = null;
let currentRole = null;

// 显示登录面板
function showLogin(role) {
  document.getElementById('driver-login').style.display = 'none';
  document.getElementById('admin-login').style.display = 'none';
  
  if (role === 'driver') {
    document.getElementById('driver-login').style.display = 'block';
  } else if (role === 'admin') {
    document.getElementById('admin-login').style.display = 'block';
  }
}

// 司机登录
function loginAsDriver() {
  const name = document.getElementById('driver-name').value.trim();
  if (!name) {
    alert('请输入姓名');
    return;
  }
  currentUser = name;
  currentRole = 'driver';
  showDriverView();
}

// 管理员登录
function loginAsAdmin() {
  const pwd = document.getElementById('admin-password').value;
  if (pwd !== 'admin') { // 默认密码 admin，可自行修改
    alert('密码错误');
    return;
  }
  currentRole = 'admin';
  showAdminView();
  renderAllTasks();
}

// 显示司机视图
function showDriverView() {
  document.getElementById('login-section').style.display = 'none';
  document.getElementById('admin-view').style.display = 'none';
  document.getElementById('driver-view').style.display = 'block';
  document.getElementById('current-driver-name').textContent = currentUser;
  renderDriverTasks();
}

// 显示管理员视图
function showAdminView() {
  document.getElementById('login-section').style.display = 'none';
  document.getElementById('driver-view').style.display = 'none';
  document.getElementById('admin-view').style.display = 'block';
}

// 退出登录
function logout() {
  currentUser = null;
  currentRole = null;
  document.getElementById('login-section').style.display = 'block';
  document.getElementById('driver-view').style.display = 'none';
  document.getElementById('admin-view').style.display = 'none';
  document.getElementById('driver-name').value = '';
  document.getElementById('admin-password').value = '';
}

// 添加装货点输入框
function addPickupField() {
  const container = document.getElementById('pickup-container');
  const div = document.createElement('div');
  div.className = 'location-item';
  div.innerHTML = `
    <input type="text" placeholder="装货点名称" class="pickup-name" />
    <input type="text" placeholder="联系人" class="pickup-contact" />
    <input type="time" class="pickup-time" />
  `;
  container.appendChild(div);
}

// 添加卸货点输入框
function addDropoffField() {
  const container = document.getElementById('dropoff-container');
  const div = document.createElement('div');
  div.className = 'location-item';
  div.innerHTML = `
    <input type="text" placeholder="卸货点名称" class="dropoff-name" />
    <input type="text" placeholder="联系人" class="dropoff-contact" />
    <input type="time" class="dropoff-time" />
  `;
  container.appendChild(div);
}

// 保存任务
function saveTask() {
  const driver = document.getElementById('task-driver').value.trim();
  const name = document.getElementById('task-name').value.trim();
  const date = document.getElementById('task-date').value;

  if (!driver || !name || !date) {
    alert('请填写司机、任务名和日期');
    return;
  }

  // 获取所有装货点
  const pickupElements = document.querySelectorAll('#pickup-container .location-item');
  const pickups = Array.from(pickupElements).map(el => {
    return {
      name: el.querySelector('.pickup-name').value,
      contact: el.querySelector('.pickup-contact').value,
      time: el.querySelector('.pickup-time').value
    };
  }).filter(p => p.name);

  // 获取所有卸货点
  const dropoffElements = document.querySelectorAll('#dropoff-container .location-item');
  const dropoffs = Array.from(dropoffElements).map(el => {
    return {
      name: el.querySelector('.dropoff-name').value,
      contact: el.querySelector('.dropoff-contact').value,
      time: el.querySelector('.dropoff-time').value
    };
  }).filter(d => d.name);

  if (pickups.length === 0 && dropoffs.length === 0) {
    alert('请至少添加一个装货点或卸货点');
    return;
  }

  const newTask = {
    id: Date.now(),
    driver,
    name,
    date,
    pickups,
    dropoffs,
    createdAt: new Date().toLocaleString()
  };

  const tasks = JSON.parse(localStorage.getItem('tasks'));
  tasks.push(newTask);
  localStorage.setItem('tasks', JSON.stringify(tasks));

  alert('✅ 任务保存成功！');
  renderAllTasks();

  // 清空表单（可选）
  document.getElementById('task-driver').value = '';
  document.getElementById('task-name').value = '';
  document.getElementById('task-date').value = '';
  document.getElementById('pickup-container').innerHTML = `
    <div class="location-item">
      <input type="text" placeholder="装货点名称" class="pickup-name" />
      <input type="text" placeholder="联系人" class="pickup-contact" />
      <input type="time" class="pickup-time" />
    </div>`;
  document.getElementById('dropoff-container').innerHTML = `
    <div class="location-item">
      <input type="text" placeholder="卸货点名称" class="dropoff-name" />
      <input type="text" placeholder="联系人" class="dropoff-contact" />
      <input type="time" class="dropoff-time" />
    </div>`;
}

// 渲染司机任务
function renderDriverTasks() {
  const tasks = JSON.parse(localStorage.getItem('tasks'));
  const myTasks = tasks.filter(task => task.driver === currentUser);
  const container = document.getElementById('driver-tasks');
  const noTasks = document.getElementById('no-tasks');

  container.innerHTML = '';
  if (myTasks.length === 0) {
    noTasks.style.display = 'block';
    return;
  } else {
    noTasks.style.display = 'none';
  }

  myTasks.forEach(task => {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-card';
    let html = `<h4>📅 ${task.name} - ${task.date}</h4>`;

    if (task.pickups.length > 0) {
      html += `<p><strong>📦 装货点：</strong></p><div class="task-list">`;
      task.pickups.forEach((p, i) => {
        html += `<p>${i+1}. ${p.name} | 联系人：${p.contact} | 时间：${p.time || '未指定'}</p>`;
      });
      html += `</div>`;
    }

    if (task.dropoffs.length > 0) {
      html += `<p><strong>🏁 卸货点：</strong></p><div class="task-list">`;
      task.dropoffs.forEach((d, i) => {
        html += `<p>${i+1}. ${d.name} | 联系人：${d.contact} | 时间：${d.time || '未指定'}</p>`;
      });
      html += `</div>`;
    }

    taskDiv.innerHTML = html;
    container.appendChild(taskDiv);
  });
}

// 渲染所有任务（管理员）
function renderAllTasks() {
  const tasks = JSON.parse(localStorage.getItem('tasks'));
  const container = document.getElementById('all-tasks-list');
  container.innerHTML = '';

  if (tasks.length === 0) {
    container.innerHTML = '<p>暂无任务</p>';
    return;
  }

  tasks.forEach(task => {
    const taskDiv = document.createElement('div');
    taskDiv.className = 'task-card';
    let html = `
      <h4>🚛 ${task.name} | 司机：${task.driver} | 日期：${task.date}</h4>
      <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️ 删除</button>
    `;

    if (task.pickups.length > 0) {
      html += `<p><strong>📦 装货点：</strong></p><div class="task-list">`;
      task.pickups.forEach((p, i) => {
        html += `<p>${i+1}. ${p.name} | 联系人：${p.contact} | 时间：${p.time || '未指定'}</p>`;
      });
      html += `</div>`;
    }

    if (task.dropoffs.length > 0) {
      html += `<p><strong>🏁 卸货点：</strong></p><div class="task-list">`;
      task.dropoffs.forEach((d, i) => {
        html += `<p>${i+1}. ${d.name} | 联系人：${d.contact} | 时间：${d.time || '未指定'}</p>`;
      });
      html += `</div>`;
    }

    taskDiv.innerHTML = html;
    container.appendChild(taskDiv);
  });
}

// 删除任务
function deleteTask(id) {
  if (!confirm('确定删除此任务？')) return;
  let tasks = JSON.parse(localStorage.getItem('tasks'));
  tasks = tasks.filter(task => task.id !== id);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  if (currentRole === 'admin') {
    renderAllTasks();
  } else if (currentRole === 'driver') {
    renderDriverTasks();
  }
}