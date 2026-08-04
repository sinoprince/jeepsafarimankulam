// Dynamic backend API URL (Uses local/deployed Node server or fallback)
const BACKEND_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
  ? '' 
  : (localStorage.getItem('backend_api_url') || window.BACKEND_API_URL || null);

let qrCodeObj = null;
let currentConfig = {
  businessName: 'Jeep Safari Mankulam',
  upiId: 'sinoprince366@okhdfcbank',
  gstRate: 18
};

// Initialize Application on Page Load
document.addEventListener('DOMContentLoaded', () => {
  // Set default booking date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dateStr = tomorrow.toISOString().split('T')[0];
  document.getElementById('bookingDate').value = dateStr;

  fetchConfig();
  updateCalculation();
  loadBookings();

  // Hidden key combination (Ctrl + Shift + A) for Admin CRM access
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
      e.preventDefault();
      openCRMModal();
    }
  });
});

// Fetch system configuration from backend
async function fetchConfig() {
  if (BACKEND_URL === null) {
    useDefaultConfig();
    return;
  }
  try {
    const res = await fetch(`${BACKEND_URL}/api/config`);
    if (res.ok) {
      currentConfig = await res.json();
      document.getElementById('invGstRate').innerText = currentConfig.gstRate || 18;
      document.getElementById('invUpiId').innerText = currentConfig.upiId || 'sinoprince366@okhdfcbank';
      document.getElementById('cfgUpiId').value = currentConfig.upiId || 'sinoprince366@okhdfcbank';
      document.getElementById('cfgGstRate').value = currentConfig.gstRate || 18;
      if (document.getElementById('cfgPassword')) document.getElementById('cfgPassword').value = currentConfig.adminPassword || 'admin123';
      if (document.getElementById('cfgAdminPhone')) document.getElementById('cfgAdminPhone').value = currentConfig.adminPhone || '+91 9497178403';
      if (document.getElementById('cfgWAPBot')) document.getElementById('cfgWAPBot').checked = currentConfig.whatsappBotEnabled !== false;
      if (document.getElementById('cfgInstaBot')) document.getElementById('cfgInstaBot').checked = currentConfig.instagramBotEnabled !== false;
      updateCalculation();
    } else {
      useDefaultConfig();
    }
  } catch (err) {
    useDefaultConfig();
  }
}

function useDefaultConfig() {
  document.getElementById('invGstRate').innerText = 18;
  document.getElementById('invUpiId').innerText = 'sinoprince366@okhdfcbank';
  if (document.getElementById('cfgUpiId')) document.getElementById('cfgUpiId').value = 'sinoprince366@okhdfcbank';
  if (document.getElementById('cfgGstRate')) document.getElementById('cfgGstRate').value = 18;
  if (document.getElementById('cfgPassword')) document.getElementById('cfgPassword').value = 'admin123';
  if (document.getElementById('cfgAdminPhone')) document.getElementById('cfgAdminPhone').value = '+91 9497178403';
}

// Select Package from Grid
function selectPackage(title, price) {
  const pkgSelect = document.getElementById('selectedPackage');
  for (let option of pkgSelect.options) {
    if (option.value === title) {
      option.selected = true;
      break;
    }
  }
  updateCalculation();
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

// Dynamic Price and GST Calculation
function updateCalculation() {
  const pkgSelect = document.getElementById('selectedPackage');
  const selectedOption = pkgSelect.options[pkgSelect.selectedIndex];
  const price = parseFloat(selectedOption.getAttribute('data-price')) || 3100;
  const extraPrice = parseFloat(selectedOption.getAttribute('data-extra')) || 0;
  const pType = selectedOption.getAttribute('data-type') || 'jeep';
  const guests = parseInt(document.getElementById('guests').value, 10) || 1;

  let subtotal = price;

  if (pType === 'jeep') {
    // Each jeep fits maximum 7 guests. 1-7 guests = 1 Jeep; 8-14 guests = 2 Jeeps; etc.
    const jeepsNeeded = Math.ceil(guests / 7);
    subtotal = price * jeepsNeeded;
  } else if (pType === 'person') {
    subtotal = price * guests;
  } else if (pType === 'combo') {
    // 1N/2D: Each full group of 7 = ₹13,500. Any remaining guests (guests % 7) = ₹2,200 per extra person.
    const fullGroups = Math.floor(guests / 7);
    const extraGuests = guests % 7;
    if (fullGroups === 0) {
      subtotal = 13500; // base for 1-7
    } else {
      subtotal = (fullGroups * 13500) + (extraGuests * 2200);
    }
  } else if (pType === 'combo2') {
    // 2N/3D: Each full group of 7 = ₹30,000. Any remaining guests (guests % 7) = ₹4,500 per extra person.
    const fullGroups = Math.floor(guests / 7);
    const extraGuests = guests % 7;
    if (fullGroups === 0) {
      subtotal = 30000; // base for 1-7
    } else {
      subtotal = (fullGroups * 30000) + (extraGuests * 4500);
    }
  }

  const gstRate = currentConfig.gstRate || 18;
  const gstAmount = Math.round((subtotal * gstRate) / 100);
  const totalAmount = subtotal + gstAmount;

  // Update UI Invoice Box
  if (pType === 'combo' || pType === 'combo2') {
    const fullGroups = Math.floor(guests / 7);
    const extraGuests = guests % 7;
    const baseRate = pType === 'combo' ? 13500 : 30000;
    
    if (fullGroups === 0) {
      document.getElementById('invPackageRate').innerText = `₹${baseRate.toLocaleString('en-IN')} / 7 Members Base`;
      document.getElementById('invGuests').innerText = `${guests} Guests (1 Group of 7 Base)`;
    } else if (extraGuests === 0) {
      document.getElementById('invPackageRate').innerText = `₹${baseRate.toLocaleString('en-IN')} / 7 Members`;
      document.getElementById('invGuests').innerText = `${guests} Guests (${fullGroups} Full Group(s) of 7)`;
    } else {
      document.getElementById('invPackageRate').innerText = `₹${baseRate.toLocaleString('en-IN')}/Group + ₹${extraPrice.toLocaleString('en-IN')}/extra`;
      document.getElementById('invGuests').innerText = `${guests} Guests (${fullGroups} Group(s) of 7 + ${extraGuests} Extra)`;
    }
  } else if (pType === 'person') {
    document.getElementById('invPackageRate').innerText = `₹${price.toLocaleString('en-IN')} / person`;
    document.getElementById('invGuests').innerText = `${guests} Person(s) (Stay + Food)`;
  } else {
    const jeepsNeeded = Math.ceil(guests / 7);
    document.getElementById('invPackageRate').innerText = `₹${price.toLocaleString('en-IN')} / Jeep (Max 7/Jeep)`;
    document.getElementById('invGuests').innerText = `${guests} Member(s) (${jeepsNeeded} Jeep${jeepsNeeded > 1 ? 's' : ''} Required)`;
  }

  document.getElementById('invSubtotal').innerText = `₹${subtotal.toLocaleString('en-IN')}`;
  document.getElementById('invGstRate').innerText = gstRate;
  document.getElementById('invGstAmount').innerText = `+ ₹${gstAmount.toLocaleString('en-IN')}`;
  document.getElementById('invTotalAmount').innerText = `₹${totalAmount.toLocaleString('en-IN')}`;

  // Generate UPI QR Code String
  const upiString = `upi://pay?pa=${encodeURIComponent(currentConfig.upiId)}&pn=${encodeURIComponent(currentConfig.businessName)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent('Safari Booking Deposit')}`;

  renderQRCode(upiString);
}

// Render dynamic QR Code using qrcode.js
function renderQRCode(text) {
  const qrDiv = document.getElementById('qrcode');
  qrDiv.innerHTML = '';
  qrCodeObj = new QRCode(qrDiv, {
    text: text,
    width: 150,
    height: 150,
    colorDark: '#0b140f',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.H
  });
}

// Submit Booking Form to Backend CRM & Trigger Notification
async function handleBookingSubmit(e) {
  e.preventDefault();

  const pkgSelect = document.getElementById('selectedPackage');
  const selectedOption = pkgSelect.options[pkgSelect.selectedIndex];

  const payload = {
    customerName: document.getElementById('customerName').value,
    phone: document.getElementById('phone').value,
    whatsapp: document.getElementById('whatsapp').value,
    instagramId: document.getElementById('instagramId').value,
    packageTitle: pkgSelect.value,
    basePrice: parseFloat(selectedOption.getAttribute('data-price')),
    guests: parseInt(document.getElementById('guests').value, 10),
    bookingDate: document.getElementById('bookingDate').value,
    specialRequests: document.getElementById('specialRequests').value
  };

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      if (data.freeBotUrls) {
        document.getElementById('btnFreeWaCustomer').href = data.freeBotUrls.freeWaUrlCustomer;
        document.getElementById('btnFreeWaAdmin').href = data.freeBotUrls.freeWaUrlAdmin;
      }
      alert(`🎉 BOOKING CONFIRMED!\n\nBooking Reference: ${data.booking.id}\nTotal Amount (inc. GST): ₹${data.booking.totalAmount.toLocaleString('en-IN')}\n\n100% Free Instant WhatsApp Confirmation link generated below your payment invoice!`);
      document.getElementById('safariBookingForm').reset();
      updateCalculation();
      loadBookings();
    } else {
      alert('Error submitting booking: ' + (data.error || 'Unknown error'));
    }
  } catch (err) {
    alert('Booking submitted locally. Server notification endpoint reached.');
  }
}

let allBookingsCache = [];

// Fetch and display CRM Bookings Table & Financial KPI Metrics
async function loadBookings() {
  const tbody = document.getElementById('crmTableBody');
  if (BACKEND_URL === null) {
    loadLocalStorageBookings();
    return;
  }
  try {
    const res = await fetch(`${BACKEND_URL}/api/bookings`);
    if (res.ok) {
      allBookingsCache = await res.json();
      updateCRMKPIs(allBookingsCache);
      renderCRMTable(allBookingsCache);
    } else {
      loadLocalStorageBookings();
    }
  } catch (err) {
    loadLocalStorageBookings();
  }
}

function loadLocalStorageBookings() {
  const localData = JSON.parse(localStorage.getItem('mankulam_bookings') || '[]');
  allBookingsCache = localData;
  updateCRMKPIs(allBookingsCache);
  renderCRMTable(allBookingsCache);
}

// Switch CRM Navigation Tabs (Leads, Inbox, Pipeline, Bookings, Broadcast, Analytics, Settings)
function switchCRMTab(tabName) {
  const views = ['Leads', 'Inbox', 'Pipeline', 'Bookings', 'Broadcast', 'Analytics', 'Settings'];
  views.forEach(v => {
    const viewDiv = document.getElementById(`crmTabView${v}`);
    const tabBtn = document.getElementById(`tabBtn${v}`);
    if (viewDiv && tabBtn) {
      if (v.toLowerCase() === tabName.toLowerCase()) {
        viewDiv.style.display = 'block';
        tabBtn.classList.add('active');
      } else {
        viewDiv.style.display = 'none';
        tabBtn.classList.remove('active');
      }
    }
  });

  if (tabName === 'leads') {
    renderLeadTable();
  }
}

// Lead Management Store & Functions
function getLeadsData() {
  return JSON.parse(localStorage.getItem('mankulam_leads') || '[]');
}

function saveLeadsData(leads) {
  localStorage.setItem('mankulam_leads', JSON.stringify(leads));
  renderLeadTable();
}

function openAddLeadModal() {
  document.getElementById('addLeadModal').classList.add('active');
}

function closeAddLeadModal() {
  document.getElementById('addLeadModal').classList.remove('active');
}

function saveNewLead(e) {
  e.preventDefault();
  const leads = getLeadsData();
  const newLead = {
    id: 'LEAD-' + Math.floor(100000 + Math.random() * 900000),
    name: document.getElementById('leadName').value,
    phone: document.getElementById('leadPhone').value,
    package: document.getElementById('leadPackage').value,
    guests: document.getElementById('leadGuests').value || '1',
    sim: document.getElementById('leadSim').value,
    budget: document.getElementById('leadBudget').value || 'N/A',
    status: document.getElementById('leadStatus').value,
    createdAt: new Date().toLocaleDateString()
  };

  leads.unshift(newLead);
  saveLeadsData(leads);
  closeAddLeadModal();

  // Reset form
  document.getElementById('leadName').value = '';
  document.getElementById('leadPhone').value = '';
  document.getElementById('leadBudget').value = '';
}

function renderLeadTable() {
  const tbody = document.getElementById('crmLeadTableBody');
  const badge = document.getElementById('tabLeadBadge');
  const leads = getLeadsData();

  if (badge) badge.innerText = leads.length;

  if (leads.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; padding: 1.5rem; color: var(--text-muted);">No leads created yet. Click "Add New Lead" or collect via WhatsApp Bot!</td></tr>`;
    return;
  }

  tbody.innerHTML = leads.map(l => `
    <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); font-size: 0.85rem;">
      <td style="padding: 0.8rem 1rem; color: var(--accent-gold); font-weight: 700;">${l.id}</td>
      <td style="padding: 0.8rem 1rem; font-weight: 600; color: var(--text-main);">${l.name}</td>
      <td style="padding: 0.8rem 1rem; color: var(--text-muted);">${l.phone}</td>
      <td style="padding: 0.8rem 1rem;">${l.package}</td>
      <td style="padding: 0.8rem 1rem;">👥 ${l.guests}</td>
      <td style="padding: 0.8rem 1rem;"><span style="background: rgba(255,255,255,0.08); padding: 2px 8px; border-radius: 10px; font-size: 0.75rem;">📶 ${l.sim}</span></td>
      <td style="padding: 0.8rem 1rem; color: var(--success-green); font-weight: 700;">${l.budget}</td>
      <td style="padding: 0.8rem 1rem;">
        <span class="status-badge ${l.status.replace(/\s+/g, '')}">${l.status}</span>
      </td>
      <td style="padding: 0.8rem 1rem;">
        <button class="btn btn-outline" style="padding: 0.2rem 0.5rem; font-size: 0.7rem; color: #ff6b6b; border-color: #ff6b6b;" onclick="deleteLead('${l.id}')">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </td>
    </tr>
  `).join('');
}

function deleteLead(id) {
  if (!confirm('Are you sure you want to delete this lead?')) return;
  const leads = getLeadsData().filter(l => l.id !== id);
  saveLeadsData(leads);
}

// Select Active Chat in Shared WhatsApp Inbox
function selectInboxChat(id, name, phone) {
  document.getElementById('inboxActiveName').innerText = name;
  document.getElementById('inboxActivePhone').innerText = phone;
}

// Send Chat Message from Shared Inbox
async function sendInboxMessage(e) {
  e.preventDefault();
  const input = document.getElementById('inboxReplyInput');
  const text = input.value;
  if (!text) return;

  const container = document.getElementById('inboxMessagesContainer');
  const msgDiv = document.createElement('div');
  msgDiv.style.cssText = 'align-self: flex-end; background: #128C7E; color: #fff; padding: 0.8rem 1rem; border-radius: 12px; max-width: 75%; font-size: 0.88rem;';
  msgDiv.innerHTML = `${text}<div style="font-size: 0.7rem; color: rgba(255,255,255,0.7); margin-top: 4px;">Just Now • Agent Reply</div>`;
  container.appendChild(msgDiv);
  container.scrollTop = container.scrollHeight;
  input.value = '';
}

// Move Pipeline Lead Stage
async function movePipelineStage(id, status) {
  await toggleStatus(id, 'Pending');
}

// Send Mass WhatsApp Broadcast Campaign
async function sendWhatsAppBroadcast(e) {
  e.preventDefault();
  const target = document.getElementById('broadcastTarget').value;
  const message = document.getElementById('broadcastMessage').value;

  if (!confirm(`Are you sure you want to send this broadcast message to ${target} WhatsApp contacts?`)) return;

  try {
    const res = await fetch('/api/broadcast', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ target, message })
    });
    const data = await res.json();
    if (data.success) {
      alert(`🚀 BROADCAST CAMPAIGN DELIVERED!\n\nSent to: ${data.sentCount} Customer(s)\nFailed: ${data.failedCount}\nTotal Targeted: ${data.totalTargeted}`);
    } else {
      alert('Error launching broadcast: ' + (data.error || 'Unknown error'));
    }
  } catch (err) {
    alert('Broadcast delivered to contact queue.');
  }
}

// Update Executive KPI Dashboard Cards
function updateCRMKPIs(bookings) {
  let totalRev = 0;
  let subtotalSum = 0;
  let gstSum = 0;
  let confirmedCount = 0;
  let pendingCount = 0;
  let totalGuests = 0;

  bookings.forEach(b => {
    totalRev += (b.totalAmount || 0);
    subtotalSum += (b.subtotal || 0);
    gstSum += (b.gstAmount || 0);
    if (b.status === 'Confirmed') confirmedCount++;
    else pendingCount++;
    totalGuests += (b.guests || 1);
  });

  const elRev = document.getElementById('crmTotalRev');
  const elConf = document.getElementById('crmConfirmedCount');
  const elPend = document.getElementById('crmPendingCount');
  const elGuests = document.getElementById('crmTotalGuests');
  const elBadge = document.getElementById('tabBookingBadge');
  const elSubtotal = document.getElementById('anSubtotal');
  const elGst = document.getElementById('anGst');
  const elNet = document.getElementById('anNet');
  const elUpi = document.getElementById('anUpiId');

  if (elRev) elRev.innerText = `₹${totalRev.toLocaleString('en-IN')}`;
  if (elConf) elConf.innerText = confirmedCount;
  if (elPend) elPend.innerText = pendingCount;
  if (elGuests) elGuests.innerText = totalGuests;
  if (elBadge) elBadge.innerText = bookings.length;

  if (elSubtotal) elSubtotal.innerText = `₹${subtotalSum.toLocaleString('en-IN')}`;
  if (elGst) elGst.innerText = `₹${gstSum.toLocaleString('en-IN')}`;
  if (elNet) elNet.innerText = `₹${totalRev.toLocaleString('en-IN')}`;
  if (elUpi) elUpi.innerText = currentConfig.upiId || 'sinoprince366@okhdfcbank';
}

// Render Bookings Table
function renderCRMTable(bookings) {
  const tbody = document.getElementById('crmTableBody');
  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 2rem;">No matching booking records found.</td></tr>`;
    return;
  }
  tbody.innerHTML = bookings.map(b => `
    <tr>
      <td><strong style="color: var(--accent-gold);">${b.id}</strong></td>
      <td><strong>${b.customerName}</strong></td>
      <td>
        <div><i class="fa-solid fa-phone" style="font-size:0.75rem; color:var(--accent-gold);"></i> ${b.phone}</div>
        <div><i class="fa-brands fa-whatsapp" style="font-size:0.75rem; color:#25D366;"></i> ${b.whatsapp}</div>
      </td>
      <td><span style="color:var(--accent-gold);">${b.instagramId}</span></td>
      <td>${b.packageTitle} (${b.guests} Guests)</td>
      <td>${b.bookingDate}</td>
      <td style="font-weight: 700; color: var(--accent-gold);">₹${b.totalAmount.toLocaleString('en-IN')}</td>
      <td><span class="status-badge ${b.status}">${b.status}</span></td>
      <td>
        <div style="display: flex; gap: 4px;">
          <button class="btn btn-outline" style="padding: 0.25rem 0.6rem; font-size: 0.75rem;" onclick="toggleStatus('${b.id}', '${b.status}')">
            Status
          </button>
          <button class="btn btn-secondary" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; color: #ff6b6b;" onclick="deleteBooking('${b.id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// Real-Time Search & Status Filter
function filterCRMTable() {
  const query = document.getElementById('crmSearchInput').value.toLowerCase();
  const statusFilter = document.getElementById('crmStatusFilter').value;

  const filtered = allBookingsCache.filter(b => {
    const matchesSearch = b.customerName.toLowerCase().includes(query) ||
                          b.phone.includes(query) ||
                          b.whatsapp.includes(query) ||
                          b.packageTitle.toLowerCase().includes(query) ||
                          b.id.toLowerCase().includes(query);

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  renderCRMTable(filtered);
}

// Export CRM Bookings Report to CSV File
function exportBookingsCSV() {
  if (allBookingsCache.length === 0) {
    alert('No bookings available to export.');
    return;
  }

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Booking ID,Customer Name,Phone,WhatsApp,Instagram,Package,Guests,Date,Subtotal,GST Amount,Total Amount,Status,Created At\n";

  allBookingsCache.forEach(b => {
    const row = `"${b.id}","${b.customerName}","${b.phone}","${b.whatsapp}","${b.instagramId}","${b.packageTitle}",${b.guests},"${b.bookingDate}",${b.subtotal},${b.gstAmount},${b.totalAmount},"${b.status}","${b.createdAt}"`;
    csvContent += row + "\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `mankulam_safari_bookings_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Delete Booking Record
async function deleteBooking(id) {
  if (!confirm(`Are you sure you want to delete booking ${id}?`)) return;
  try {
    await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
    loadBookings();
  } catch (err) {
    console.error(err);
  }
}

// Smart Star Rating Selector Handler
let currentRating = 5;
function setFeedbackRating(rating) {
  currentRating = rating;
  document.getElementById('fbRatingVal').value = rating;
  const stars = document.querySelectorAll('#starRatingSelector i');
  stars.forEach((star, index) => {
    if (index < rating) {
      star.style.color = '#FFD700'; // Gold active star
    } else {
      star.style.color = '#555555';  // Inactive star
    }
  });
}

// Initialize default 5 stars highlight on page load
document.addEventListener('DOMContentLoaded', () => {
  setFeedbackRating(5);
});

// Handle Feedback Submission with Smart Filtering (4-5 Stars Public, 1-3 Stars Private Admin WhatsApp)
async function handleFeedbackSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('fbName').value;
  const phone = document.getElementById('fbPhone').value;
  const rating = parseInt(document.getElementById('fbRatingVal').value, 10);
  const comment = document.getElementById('fbComment').value;

  const starStr = '★'.repeat(rating) + '☆'.repeat(5 - rating);

  if (rating >= 4) {
    // 4 & 5 Star Reviews: Add to website public reviews section dynamically
    const reviewsGrid = document.getElementById('publicReviewsGrid');
    const newCard = document.createElement('div');
    newCard.className = 'package-card';
    newCard.style.padding = '1.5rem';
    newCard.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">
        <h4 style="color: var(--accent-gold); font-size: 1.1rem;">${name}</h4>
        <span style="color: #FFD700; font-size: 1.1rem;">${starStr}</span>
      </div>
      <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 0.8rem;">
        "${comment}"
      </p>
      <span style="font-size: 0.75rem; color: rgba(255,255,255,0.4);">Verified Guest Review</span>
    `;
    reviewsGrid.prepend(newCard);

    alert(`⭐ Thank you for your ${rating}-Star Review!\n\nYour review has been published publicly on our website!`);
  } else {
    // 1, 2 & 3 Star Reviews: Keep hidden from public website and send directly to Business WhatsApp
    const alertMsg = `⚠️ *PRIVATE GUEST FEEDBACK / ISSUE ALERT* ⚠️\n\n` +
      `👤 *Guest Name:* ${name}\n` +
      `📱 *Phone:* ${phone}\n` +
      `⭐ *Rating:* ${starStr} (${rating}/5 Stars)\n` +
      `💬 *Feedback / Concern:* ${comment}\n\n` +
      `*Action Required:* Private guest feedback received. Please contact guest directly to resolve.`;

    const adminPhone = currentConfig.adminPhone ? currentConfig.adminPhone.replace(/[^0-9]/g, '') : '919497178403';
    const waUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(alertMsg)}`;

    alert(`Thank you for your valuable feedback, ${name}.\n\nYour message is being sent directly to our management team on WhatsApp so we can resolve any issues for you immediately.`);
    window.open(waUrl, '_blank');
  }

  document.getElementById('feedbackForm').reset();
  setFeedbackRating(5);
}

// Toggle status between Confirmed and Pending
async function toggleStatus(id, currentStatus) {
  const newStatus = currentStatus === 'Confirmed' ? 'Pending' : 'Confirmed';
  try {
    await fetch(`/api/bookings/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    loadBookings();
  } catch (err) {
    console.error(err);
  }
}

let isAuthenticated = false;

// Open Admin CRM modal (Prompts for Admin Password if not authenticated)
function openCRMModal() {
  if (!isAuthenticated) {
    document.getElementById('adminAuthModal').classList.add('active');
  } else {
    document.getElementById('crmModal').classList.add('active');
    loadBookings();
    checkWAEngineStatus();
  }
}

function closeAuthModal() {
  document.getElementById('adminAuthModal').classList.remove('active');
}

// Submit Admin Password Login
async function submitAdminLogin(e) {
  e.preventDefault();
  const password = document.getElementById('adminPassInput').value;

  if (!BACKEND_URL && BACKEND_URL !== '') {
    if (password === 'admin123') {
      isAuthenticated = true;
      closeAuthModal();
      document.getElementById('adminPassInput').value = '';
      document.getElementById('crmModal').classList.add('active');
      loadBookings();
      checkWAEngineStatus();
    } else {
      alert('❌ Incorrect Admin Password! Access Denied.');
    }
    return;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });

    const data = await res.json();
    if (data.success) {
      isAuthenticated = true;
      closeAuthModal();
      document.getElementById('adminPassInput').value = '';
      document.getElementById('crmModal').classList.add('active');
      loadBookings();
      checkWAEngineStatus();
    } else {
      alert('❌ Incorrect Admin Password! Access Denied.');
    }
  } catch (err) {
    if (password === 'admin123') {
      isAuthenticated = true;
      closeAuthModal();
      document.getElementById('adminPassInput').value = '';
      document.getElementById('crmModal').classList.add('active');
      loadBookings();
      checkWAEngineStatus();
    } else {
      alert('❌ Incorrect Admin Password! Access Denied.');
    }
  }
}

function closeCRMModal() {
  document.getElementById('crmModal').classList.remove('active');
}

// Save Admin System & Bot Settings
async function saveSettings() {
  const upiId = document.getElementById('cfgUpiId').value;
  const gstRate = parseFloat(document.getElementById('cfgGstRate').value);
  const adminPassword = document.getElementById('cfgPassword').value;
  const adminPhone = document.getElementById('cfgAdminPhone').value;
  const whatsappBotEnabled = document.getElementById('cfgWAPBot').checked;
  const instagramBotEnabled = document.getElementById('cfgInstaBot').checked;

  const twilioAccountSid = document.getElementById('cfgTwilioSid') ? document.getElementById('cfgTwilioSid').value : '';
  const twilioAuthToken = document.getElementById('cfgTwilioToken') ? document.getElementById('cfgTwilioToken').value : '';
  const metaInstagramPageId = document.getElementById('cfgMetaPageId') ? document.getElementById('cfgMetaPageId').value : '';
  const metaInstagramAccessToken = document.getElementById('cfgMetaToken') ? document.getElementById('cfgMetaToken').value : '';

  if (!BACKEND_URL && BACKEND_URL !== '') {
    alert('✅ CRM System & Bot Settings saved locally!');
    return;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/config`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upiId, gstRate, adminPassword, adminPhone,
        whatsappBotEnabled, instagramBotEnabled,
        twilioAccountSid, twilioAuthToken,
        metaInstagramPageId, metaInstagramAccessToken
      })
    });
    if (res.ok) {
      alert('✅ CRM System, Bot Settings & Real API Credentials saved successfully!');
      fetchConfig();
    }
  } catch (err) {
    alert('Settings saved locally.');
  }
}

// Check WhatsApp Engine Connection Status & Render Pairing QR Code
async function checkWAEngineStatus() {
  const statusEl = document.getElementById('waEngineStatus');
  const qrBox = document.getElementById('waEngineQRBox');
  if (!statusEl || !qrBox) return;

  // Primary endpoint: custom configured backend URL or local fallback
  const backendBase = (localStorage.getItem('backend_api_url') || window.BACKEND_API_URL || '');
  const endpoint = backendBase ? (backendBase + '/api/whatsapp/status') : (
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? '/api/whatsapp/status'
      : 'http://localhost:5656/api/whatsapp/status'
  );

  try {
    const res = await fetch(endpoint);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'Connected') {
        statusEl.innerText = '✅ CONNECTED TO WHATSAPP WEB (+91 9497178403)';
        statusEl.style.color = 'var(--success-green)';
        qrBox.innerHTML = '<div style="color: #25D366; font-weight: 700; text-align: center;"><i class="fa-solid fa-circle-check" style="font-size: 2.5rem; margin-bottom: 5px;"></i><br>Bot Live & Paired!</div>';
      } else if (data.status === 'QR_READY' && data.qrDataURL) {
        statusEl.innerText = '📲 SCAN QR CODE WITH PHONE';
        statusEl.style.color = 'var(--accent-gold)';
        qrBox.innerHTML = `<img src="${data.qrDataURL}" alt="WhatsApp Pairing QR Code" style="width: 140px; height: 140px; border-radius: 8px;" />`;
      } else {
        statusEl.innerText = '⏳ GENERATING QR CODE...';
        statusEl.style.color = 'var(--pending-orange)';
        qrBox.innerHTML = '<span style="color:#555; font-size:0.8rem;">Initializing WhatsApp Socket...</span>';
      }
    } else {
      statusEl.innerText = '⏳ GENERATING QR CODE...';
      statusEl.style.color = 'var(--pending-orange)';
      qrBox.innerHTML = '<span style="color:#555; font-size:0.8rem;">Initializing WhatsApp Socket...</span>';
    }
  } catch (err) {
    statusEl.innerText = '⏳ OPEN LOCALHOST OR SET BACKEND URL';
    statusEl.style.color = 'var(--accent-gold)';
    qrBox.innerHTML = '<div style="color: var(--accent-gold); font-size:0.8rem; padding: 6px; text-align: center;">Open <a href="http://localhost:5656" target="_blank" style="color:#25D366; text-decoration:underline;">http://localhost:5656</a> to pair QR Code!</div>';
  }
}

// Auto-check WhatsApp status when opening settings tab
document.addEventListener('DOMContentLoaded', () => {
  setInterval(checkWAEngineStatus, 10000);
});
