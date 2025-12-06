// DOM Elements
const inventoryTableBody = document.getElementById('inventoryTableBody');
const searchInput = document.getElementById('searchInput');
const addItemForm = document.getElementById('addItemForm');
const modalOverlay = document.getElementById('addModal');
const totalItemsEl = document.getElementById('totalItems');
const totalValueEl = document.getElementById('totalValue');
const lowStockEl = document.getElementById('lowStock');

// Mock Data
let inventory = [
    { id: 1, name: "Wireless Mouse", category: "Peripherals", sku: "WM-001", quantity: 45, price: 29.99 },
    { id: 2, name: "Mechanical Keyboard", category: "Peripherals", sku: "MK-002", quantity: 12, price: 89.99 },
    { id: 3, name: "27\" 4K Monitor", category: "Electronics", sku: "MN-4K-03", quantity: 5, price: 349.99 },
    { id: 4, name: "USB-C Cable (2m)", category: "Accessories", sku: "CB-USBC-04", quantity: 120, price: 12.50 },
    { id: 5, name: "Ergonomic Office Chair", category: "Office", sku: "CH-ERGO-05", quantity: 2, price: 249.99 },
    { id: 6, name: "Webcam HD 1080p", category: "Electronics", sku: "WC-HD-06", quantity: 0, price: 59.99 }
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    renderTable(inventory);
    updateStats();
});

// Render Table
function renderTable(items) {
    inventoryTableBody.innerHTML = '';

    if (items.length === 0) {
        inventoryTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--text-secondary); padding: 2rem;">
                    No items found.
                </td>
            </tr>
        `;
        return;
    }

    items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="font-weight: 500;">${item.name}</div>
            </td>
            <td>
                <span style="background: #F1F5F9; padding: 2px 8px; border-radius: 4px; font-size: 0.8rem; color: #475569;">
                    ${item.category}
                </span>
            </td>
            <td style="font-family: monospace; color: var(--text-secondary);">${item.sku}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span id="qty-${item.id}">${item.quantity}</span>
                    <div style="display: flex; gap: 4px;">
                        <button onclick="updateQuantity(${item.id}, -1)" class="action-btn" style="padding: 2px 6px; font-size: 0.8rem; font-weight: bold; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">-</button>
                        <button onclick="updateQuantity(${item.id}, 1)" class="action-btn" style="padding: 2px 6px; font-size: 0.8rem; font-weight: bold; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">+</button>
                    </div>
                </div>
            </td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${getStatusBadge(item.quantity)}</td>
            <td>
                <button onclick="deleteItem(${item.id})" class="action-btn" title="Delete">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </td>
        `;
        inventoryTableBody.appendChild(row);
    });
}

// Helper: Get Status Badge
function getStatusBadge(quantity) {
    if (quantity === 0) return '<span class="status-badge status-outofstock">Out of Stock</span>';
    if (quantity < 10) return '<span class="status-badge status-lowstock">Low Stock</span>';
    return '<span class="status-badge status-instock">In Stock</span>';
}

// Update Statistics
function updateStats() {
    const totalItems = inventory.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = inventory.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const lowStockCount = inventory.filter(item => item.quantity < 10).length;

    totalItemsEl.textContent = totalItems.toLocaleString();
    totalValueEl.textContent = '$' + totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    lowStockEl.textContent = lowStockCount;
}

// Search Filter
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = inventory.filter(item =>
        item.name.toLowerCase().includes(searchTerm) ||
        item.sku.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm)
    );
    renderTable(filtered);
});

// Modal Logic
window.openAddModal = function () {
    modalOverlay.classList.add('active');
}

window.closeAddModal = function () {
    modalOverlay.classList.remove('active');
    addItemForm.reset();
}

// Add New Item
addItemForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const newItem = {
        id: Date.now(),
        name: e.target.name.value,
        category: e.target.category.value,
        sku: e.target.sku.value,
        quantity: parseInt(e.target.quantity.value),
        price: parseFloat(e.target.price.value)
    };

    inventory.unshift(newItem); // Add to top
    renderTable(inventory);
    updateStats();
    closeAddModal();
});

// Update Quantity
window.updateQuantity = function (id, change) {
    const item = inventory.find(i => i.id === id);
    if (item) {
        const newQty = item.quantity + change;
        if (newQty >= 0) {
            item.quantity = newQty;
            renderTable(inventory); // Re-render to update status badges
            updateStats();
        }
    }
}

// Delete Item
window.deleteItem = function (id) {
    if (confirm('Are you sure you want to delete this item?')) {
        inventory = inventory.filter(item => item.id !== id);
        renderTable(inventory);
        updateStats();
    }
}

// Close modal when clicking outside
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
        closeAddModal();
    }
});
