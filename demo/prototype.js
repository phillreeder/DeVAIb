const weeklySales = [58, 76, 64, 91, 72, 84, 96];
const longerSales = [42, 53, 68, 61, 79, 88, 83];
const quarterlySales = [67, 71, 75, 78, 86, 90, 94];
const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const orders = [
  { id: '#10482', initials: 'AL', customer: 'Ava Lewis', total: '£126.40', status: 'In transit', token: 'info', text: 'dark', placed: '4 min ago' },
  { id: '#10481', initials: 'NB', customer: 'Noah Brown', total: '£84.00', status: 'Packed', token: 'success', text: 'dark', placed: '18 min ago' },
  { id: '#10480', initials: 'EC', customer: 'Eva Clarke', total: '£219.75', status: 'Payment review', token: 'warning', text: 'dark', placed: '31 min ago' },
  { id: '#10479', initials: 'OS', customer: 'Oliver Smith', total: '£58.20', status: 'Delivered', token: 'secondary', text: 'light', placed: '1 hr ago' },
];

function renderChart(values) {
  const chart = document.getElementById('salesChart');
  chart.innerHTML = values.map((value, index) => `
    <div class="bar-group">
      <div class="bar" style="height:${value}%" data-action-bg-token="primary" data-review-component-token="diagram"></div>
      <small data-color-token="muted" data-font-token="small">${labels[index]}</small>
    </div>
  `).join('');
}

function renderOrders(filter = '') {
  const needle = filter.trim().toLowerCase();
  const visible = orders.filter((order) => `${order.id} ${order.customer} ${order.status}`.toLowerCase().includes(needle));
  document.getElementById('ordersBody').innerHTML = visible.map((order) => `
    <tr data-bg-token="surface">
      <td><strong data-color-token="primary">${order.id}</strong></td>
      <td><div class="customer"><span class="customer-avatar" data-action-bg-token="secondary" data-action-text-token="light" data-review-component-token="pills">${order.initials}</span><span data-color-token="secondary">${order.customer}</span></div></td>
      <td data-color-token="primary">${order.total}</td>
      <td><span class="status" data-action-bg-token="${order.token}" data-action-text-token="${order.text}" data-review-component-token="status pills">${order.status}</span></td>
      <td data-color-token="muted">${order.placed}</td>
    </tr>
  `).join('') || '<tr><td colspan="5" data-color-token="muted">No matching orders</td></tr>';
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('visible'), 1800);
}

renderChart(weeklySales);
renderOrders();

document.querySelectorAll('[data-period]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-period]').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.dataset.actionBgToken = active ? 'primary' : 'secondary';
    });
    const period = Number(button.dataset.period);
    renderChart(period === 7 ? weeklySales : period === 30 ? longerSales : quarterlySales);
    document.getElementById('salesTotal').textContent = period === 7 ? '£74,860' : period === 30 ? '£286,420' : '£812,740';
  });
});

document.querySelectorAll('.nav-item').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach((item) => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.dataset.bgToken = active ? 'active' : 'control';
      item.dataset.actionBgToken = active ? 'primary' : 'secondary';
    });
    showToast(`${button.textContent.trim().replace(/\s+/g, ' ')} selected`);
  });
});

document.getElementById('searchInput').addEventListener('input', (event) => renderOrders(event.target.value));
document.getElementById('exportButton').addEventListener('click', () => showToast('Report prepared'));
document.getElementById('promotionButton').addEventListener('click', () => showToast('Promotion draft created'));
document.querySelectorAll('.quick-action, .support-card .button').forEach((button) => {
  button.addEventListener('click', () => showToast(button.querySelector('strong')?.textContent || button.textContent.trim()));
});
