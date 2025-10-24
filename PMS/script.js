// Sample data for the application
let users = JSON.parse(localStorage.getItem('pharmacy_users')) || [
    { id: 1, name: "Admin User", username: "admin", password: "admin123", role: "admin", joinDate: "2023-01-15" },
    { id: 2, name: "John Doe", username: "john", password: "john123", role: "staff", joinDate: "2023-03-20" }
];

let medicines = JSON.parse(localStorage.getItem('pharmacy_medicines')) || [
    { id: 1, name: "Paracetamol", category: "Tablet", stock: 150, price: 5.99, expiry: "2024-12-31", minStock: 50 },
    { id: 2, name: "Amoxicillin", category: "Capsule", stock: 80, price: 12.50, expiry: "2024-10-15", minStock: 30 },
    { id: 3, name: "Ibuprofen", category: "Tablet", stock: 25, price: 8.75, expiry: "2024-11-20", minStock: 50 },
    { id: 4, name: "Vitamin C", category: "Tablet", stock: 200, price: 15.99, expiry: "2025-02-28", minStock: 100 },
    { id: 5, name: "Cough Syrup", category: "Syrup", stock: 45, price: 9.99, expiry: "2024-08-10", minStock: 20 },
    { id: 6, name: "Insulin", category: "Injection", stock: 15, price: 45.00, expiry: "2024-05-30", minStock: 25 }
];

let activities = JSON.parse(localStorage.getItem('pharmacy_activities')) || [
    "System initialized with sample data",
    "Admin user logged in"
];

// DOM Elements
const authSection = document.getElementById('auth-section');
const appSection = document.getElementById('app-section');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const logoutBtn = document.getElementById('logout-btn');
const sidebarItems = document.querySelectorAll('.sidebar-menu li');
const pages = document.querySelectorAll('.page');
const pageTitle = document.getElementById('page-title');

// Modal Elements
const staffModal = document.getElementById('staff-modal');
const medicineModal = document.getElementById('medicine-modal');
const addStaffBtn = document.getElementById('add-staff-btn');
const addMedicineBtn = document.getElementById('add-medicine-btn');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is already logged in
    const currentUser = JSON.parse(localStorage.getItem('current_user'));
    if (currentUser) {
        showApp();
        updateDashboard();
    }

    // Auth tab switching
    loginTab.addEventListener('click', function() {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });

    registerTab.addEventListener('click', function() {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });

    // Login functionality
    loginBtn.addEventListener('click', function() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        if (!username || !password) {
            alert('Please enter both username and password');
            return;
        }
        
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            localStorage.setItem('current_user', JSON.stringify(user));
            addActivity(`${user.name} logged in`);
            showApp();
            updateDashboard();
        } else {
            alert('Invalid username or password');
        }
    });

    // Register functionality
    registerBtn.addEventListener('click', function() {
        const name = document.getElementById('register-name').value;
        const username = document.getElementById('register-username').value;
        const password = document.getElementById('register-password').value;
        const role = document.getElementById('register-role').value;
        
        if (!name || !username || !password) {
            alert('Please fill all fields');
            return;
        }
        
        // Check if username already exists
        if (users.find(u => u.username === username)) {
            alert('Username already exists');
            return;
        }
        
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name,
            username,
            password,
            role,
            joinDate: new Date().toISOString().split('T')[0]
        };
        
        users.push(newUser);
        localStorage.setItem('pharmacy_users', JSON.stringify(users));
        addActivity(`New user ${name} registered as ${role}`);
        
        alert('Registration successful! You can now login.');
        loginTab.click();
        document.getElementById('register-name').value = '';
        document.getElementById('register-username').value = '';
        document.getElementById('register-password').value = '';
    });

    // Logout functionality
    logoutBtn.addEventListener('click', function() {
        const currentUser = JSON.parse(localStorage.getItem('current_user'));
        addActivity(`${currentUser.name} logged out`);
        localStorage.removeItem('current_user');
        showAuth();
    });

    // Sidebar navigation
    sidebarItems.forEach(item => {
        item.addEventListener('click', function() {
            const pageId = this.getAttribute('data-page');
            
            // Update active states
            sidebarItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            pages.forEach(page => page.classList.remove('active'));
            document.getElementById(pageId).classList.add('active');
            
            // Update page title
            pageTitle.textContent = this.textContent.trim();
            
            // Load page-specific data
            if (pageId === 'staff') {
                loadStaffTable();
            } else if (pageId === 'medicines') {
                loadMedicineTable();
            } else if (pageId === 'low-stock') {
                loadLowStockTable();
            } else if (pageId === 'expired') {
                loadExpiredTable();
            } else if (pageId === 'dashboard') {
                updateDashboard();
            }
        });
    });

    // Initialize modals and buttons
    initModals();
});

// Show authentication section
function showAuth() {
    authSection.style.display = 'flex';
    appSection.style.display = 'none';
}

// Show application section
function showApp() {
    authSection.style.display = 'none';
    appSection.style.display = 'flex';
    
    // Set user info
    const currentUser = JSON.parse(localStorage.getItem('current_user'));
    document.getElementById('user-name').textContent = currentUser.name;
}

// Update dashboard with current data
function updateDashboard() {
    document.getElementById('total-medicines').textContent = medicines.length;
    document.getElementById('total-staff').textContent = users.length;
    
    const lowStockCount = medicines.filter(m => m.stock <= m.minStock).length;
    document.getElementById('low-stock-count').textContent = lowStockCount;
    
    const today = new Date().toISOString().split('T')[0];
    const expiredCount = medicines.filter(m => m.expiry < today).length;
    document.getElementById('expired-count').textContent = expiredCount;
    
    // Update recent activities
    const activitiesList = document.getElementById('recent-activities');
    activitiesList.innerHTML = '';
    
    const recentActivities = activities.slice(-5).reverse();
    recentActivities.forEach(activity => {
        const li = document.createElement('li');
        li.style.padding = '10px 0';
        li.style.borderBottom = '1px solid #eee';
        li.textContent = activity;
        activitiesList.appendChild(li);
    });
}

// Add a new activity
function addActivity(activity) {
    const timestamp = new Date().toLocaleString();
    activities.push(`${timestamp}: ${activity}`);
    localStorage.setItem('pharmacy_activities', JSON.stringify(activities));
    updateDashboard();
}

// Initialize modal functionality
function initModals() {
    // Staff modal
    addStaffBtn.addEventListener('click', function() {
        document.getElementById('staff-modal-title').textContent = 'Add Staff Member';
        document.getElementById('staff-name').value = '';
        document.getElementById('staff-username').value = '';
        document.getElementById('staff-password').value = '';
        document.getElementById('staff-role').value = 'staff';
        staffModal.style.display = 'flex';
    });

    document.getElementById('close-staff-modal').addEventListener('click', function() {
        staffModal.style.display = 'none';
    });

    document.getElementById('cancel-staff-btn').addEventListener('click', function() {
        staffModal.style.display = 'none';
    });

    document.getElementById('save-staff-btn').addEventListener('click', function() {
        const name = document.getElementById('staff-name').value;
        const username = document.getElementById('staff-username').value;
        const password = document.getElementById('staff-password').value;
        const role = document.getElementById('staff-role').value;
        
        if (!name || !username || !password) {
            alert('Please fill all fields');
            return;
        }
        
        // Check if username already exists
        if (users.find(u => u.username === username)) {
            alert('Username already exists');
            return;
        }
        
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            name,
            username,
            password,
            role,
            joinDate: new Date().toISOString().split('T')[0]
        };
        
        users.push(newUser);
        localStorage.setItem('pharmacy_users', JSON.stringify(users));
        addActivity(`New staff member ${name} added`);
        
        staffModal.style.display = 'none';
        loadStaffTable();
        updateDashboard();
    });

    // Medicine modal
    addMedicineBtn.addEventListener('click', function() {
        document.getElementById('medicine-modal-title').textContent = 'Add Medicine';
        document.getElementById('medicine-name').value = '';
        document.getElementById('medicine-category').value = 'Tablet';
        document.getElementById('medicine-stock').value = '';
        document.getElementById('medicine-price').value = '';
        
        // Set default expiry date to 1 year from now
        const nextYear = new Date();
        nextYear.setFullYear(nextYear.getFullYear() + 1);
        document.getElementById('medicine-expiry').value = nextYear.toISOString().split('T')[0];
        
        document.getElementById('medicine-min-stock').value = '10';
        medicineModal.style.display = 'flex';
    });

    document.getElementById('close-medicine-modal').addEventListener('click', function() {
        medicineModal.style.display = 'none';
    });

    document.getElementById('cancel-medicine-btn').addEventListener('click', function() {
        medicineModal.style.display = 'none';
    });

    document.getElementById('save-medicine-btn').addEventListener('click', function() {
        const name = document.getElementById('medicine-name').value;
        const category = document.getElementById('medicine-category').value;
        const stock = parseInt(document.getElementById('medicine-stock').value);
        const price = parseFloat(document.getElementById('medicine-price').value);
        const expiry = document.getElementById('medicine-expiry').value;
        const minStock = parseInt(document.getElementById('medicine-min-stock').value);
        
        if (!name || !stock || !price || !expiry) {
            alert('Please fill all required fields');
            return;
        }
        
        const newMedicine = {
            id: medicines.length > 0 ? Math.max(...medicines.map(m => m.id)) + 1 : 1,
            name,
            category,
            stock,
            price,
            expiry,
            minStock
        };
        
        medicines.push(newMedicine);
        localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
        addActivity(`New medicine ${name} added to inventory`);
        
        medicineModal.style.display = 'none';
        loadMedicineTable();
        updateDashboard();
    });

    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target === staffModal) {
            staffModal.style.display = 'none';
        }
        if (event.target === medicineModal) {
            medicineModal.style.display = 'none';
        }
    });
}

// Load staff table
function loadStaffTable() {
    const tbody = document.getElementById('staff-table-body');
    tbody.innerHTML = '';
    
    users.forEach(user => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.username}</td>
            <td><span class="badge ${user.role === 'admin' ? 'badge-warning' : 'badge-success'}">${user.role}</span></td>
            <td>${user.joinDate}</td>
            <td>
                <button class="btn btn-primary" onclick="editStaff(${user.id})">Edit</button>
                <button class="btn btn-cancel" onclick="deleteStaff(${user.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Load medicine table
function loadMedicineTable() {
    const tbody = document.getElementById('medicine-table-body');
    tbody.innerHTML = '';
    
    const today = new Date().toISOString().split('T')[0];
    
    medicines.forEach(medicine => {
        let status = 'Normal';
        let statusClass = 'badge-success';
        
        if (medicine.stock <= medicine.minStock) {
            status = 'Low Stock';
            statusClass = 'badge-warning';
        }
        
        if (medicine.expiry < today) {
            status = 'Expired';
            statusClass = 'badge-danger';
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${medicine.id}</td>
            <td>${medicine.name}</td>
            <td>${medicine.category}</td>
            <td>${medicine.stock}</td>
            <td>$${medicine.price.toFixed(2)}</td>
            <td>${medicine.expiry}</td>
            <td><span class="badge ${statusClass}">${status}</span></td>
            <td>
                <button class="btn btn-primary" onclick="editMedicine(${medicine.id})">Edit</button>
                <button class="btn btn-cancel" onclick="deleteMedicine(${medicine.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Load low stock table
function loadLowStockTable() {
    const tbody = document.getElementById('low-stock-table-body');
    tbody.innerHTML = '';
    
    const lowStockMedicines = medicines.filter(m => m.stock <= m.minStock);
    
    if (lowStockMedicines.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="6" style="text-align: center;">No low stock items</td>`;
        tbody.appendChild(tr);
        return;
    }
    
    lowStockMedicines.forEach(medicine => {
        let status = 'Low Stock';
        let statusClass = 'badge-warning';
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${medicine.id}</td>
            <td>${medicine.name}</td>
            <td>${medicine.stock}</td>
            <td>${medicine.minStock}</td>
            <td><span class="badge ${statusClass}">${status}</span></td>
            <td>
                <button class="btn btn-primary" onclick="restockMedicine(${medicine.id})">Restock</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Load expired table
function loadExpiredTable() {
    const tbody = document.getElementById('expired-table-body');
    tbody.innerHTML = '';
    
    const today = new Date().toISOString().split('T')[0];
    const expiredMedicines = medicines.filter(m => m.expiry < today);
    
    if (expiredMedicines.length === 0) {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td colspan="5" style="text-align: center;">No expired medicines</td>`;
        tbody.appendChild(tr);
        return;
    }
    
    expiredMedicines.forEach(medicine => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${medicine.id}</td>
            <td>${medicine.name}</td>
            <td>${medicine.expiry}</td>
            <td>${medicine.stock}</td>
            <td>
                <button class="btn btn-cancel" onclick="disposeMedicine(${medicine.id})">Dispose</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Staff management functions
function editStaff(id) {
    const user = users.find(u => u.id === id);
    if (user) {
        document.getElementById('staff-modal-title').textContent = 'Edit Staff Member';
        document.getElementById('staff-name').value = user.name;
        document.getElementById('staff-username').value = user.username;
        document.getElementById('staff-password').value = user.password;
        document.getElementById('staff-role').value = user.role;
        staffModal.style.display = 'flex';
        
        // Update save button to handle edit
        const saveBtn = document.getElementById('save-staff-btn');
        saveBtn.onclick = function() {
            const name = document.getElementById('staff-name').value;
            const username = document.getElementById('staff-username').value;
            const password = document.getElementById('staff-password').value;
            const role = document.getElementById('staff-role').value;
            
            if (!name || !username || !password) {
                alert('Please fill all fields');
                return;
            }
            
            // Check if username already exists (excluding current user)
            if (users.find(u => u.username === username && u.id !== id)) {
                alert('Username already exists');
                return;
            }
            
            user.name = name;
            user.username = username;
            user.password = password;
            user.role = role;
            
            localStorage.setItem('pharmacy_users', JSON.stringify(users));
            addActivity(`Staff member ${name} updated`);
            
            staffModal.style.display = 'none';
            loadStaffTable();
            updateDashboard();
            
            // Reset save button to default behavior
            saveBtn.onclick = document.getElementById('save-staff-btn').onclick;
        };
    }
}

function deleteStaff(id) {
    if (confirm('Are you sure you want to delete this staff member?')) {
        const user = users.find(u => u.id === id);
        users = users.filter(u => u.id !== id);
        localStorage.setItem('pharmacy_users', JSON.stringify(users));
        addActivity(`Staff member ${user.name} deleted`);
        loadStaffTable();
        updateDashboard();
    }
}

// Medicine management functions
function editMedicine(id) {
    const medicine = medicines.find(m => m.id === id);
    if (medicine) {
        document.getElementById('medicine-modal-title').textContent = 'Edit Medicine';
        document.getElementById('medicine-name').value = medicine.name;
        document.getElementById('medicine-category').value = medicine.category;
        document.getElementById('medicine-stock').value = medicine.stock;
        document.getElementById('medicine-price').value = medicine.price;
        document.getElementById('medicine-expiry').value = medicine.expiry;
        document.getElementById('medicine-min-stock').value = medicine.minStock;
        medicineModal.style.display = 'flex';
        
        // Update save button to handle edit
        const saveBtn = document.getElementById('save-medicine-btn');
        saveBtn.onclick = function() {
            const name = document.getElementById('medicine-name').value;
            const category = document.getElementById('medicine-category').value;
            const stock = parseInt(document.getElementById('medicine-stock').value);
            const price = parseFloat(document.getElementById('medicine-price').value);
            const expiry = document.getElementById('medicine-expiry').value;
            const minStock = parseInt(document.getElementById('medicine-min-stock').value);
            
            if (!name || !stock || !price || !expiry) {
                alert('Please fill all required fields');
                return;
            }
            
            medicine.name = name;
            medicine.category = category;
            medicine.stock = stock;
            medicine.price = price;
            medicine.expiry = expiry;
            medicine.minStock = minStock;
            
            localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
            addActivity(`Medicine ${name} updated`);
            
            medicineModal.style.display = 'none';
            loadMedicineTable();
            updateDashboard();
            
            // Reset save button to default behavior
            saveBtn.onclick = document.getElementById('save-medicine-btn').onclick;
        };
    }
}

function deleteMedicine(id) {
    if (confirm('Are you sure you want to delete this medicine?')) {
        const medicine = medicines.find(m => m.id === id);
        medicines = medicines.filter(m => m.id !== id);
        localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
        addActivity(`Medicine ${medicine.name} deleted from inventory`);
        loadMedicineTable();
        updateDashboard();
    }
}

function restockMedicine(id) {
    const medicine = medicines.find(m => m.id === id);
    if (medicine) {
        const newStock = prompt(`Enter new stock quantity for ${medicine.name}:`, medicine.stock + 50);
        if (newStock !== null && !isNaN(newStock) && newStock > 0) {
            medicine.stock = parseInt(newStock);
            localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
            addActivity(`Medicine ${medicine.name} restocked to ${newStock} units`);
            loadMedicineTable();
            loadLowStockTable();
            updateDashboard();
        }
    }
}

function disposeMedicine(id) {
    if (confirm('Are you sure you want to dispose of this expired medicine?')) {
        const medicine = medicines.find(m => m.id === id);
        medicines = medicines.filter(m => m.id !== id);
        localStorage.setItem('pharmacy_medicines', JSON.stringify(medicines));
        addActivity(`Expired medicine ${medicine.name} disposed`);
        loadMedicineTable();
        loadExpiredTable();
        updateDashboard();
    }
}