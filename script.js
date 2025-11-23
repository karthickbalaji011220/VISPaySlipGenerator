// =========================================================
// --- UTILITY FUNCTIONS ---
// =========================================================

/**
 * Converts a number into Indian currency words.
 * @param {number} num - The number to convert.
 * @returns {string} The amount in words prefixed by "Indian Rupee" and suffixed by "Only".
 */
function convertNumberToWords(num) {
    // Ensure the number is an integer and handle invalid inputs
    if (isNaN(num) || num === null) return 'Indian Rupee Zero Only';
    num = Math.floor(Math.abs(num)); 
    if (num === 0) return 'Indian Rupee Zero Only';
    
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    
    function n(n) {
        if (n < 20) return a[n];
        let output = b[Math.floor(n / 10)];
        if (n % 10 !== 0) output += ' ' + a[n % 10];
        return output;
    }

    let result = '';
    
    // Lakhs (1,00,000)
    const lakhs = Math.floor(num / 100000);
    if (lakhs > 0) {
        result += n(lakhs) + 'lakh ';
        num %= 100000;
    }

    // Thousands (1,000)
    const thousands = Math.floor(num / 1000);
    if (thousands > 0) {
        result += n(thousands) + 'thousand ';
        num %= 1000;
    }

    // Hundreds (100)
    const hundreds = Math.floor(num / 100);
    if (hundreds > 0) {
        result += n(hundreds) + 'hundred ';
        num %= 100;
    }

    // Remaining (1-99)
    if (num > 0) {
        if (result !== '') result += 'and ';
        result += n(num);
    }
    
    return 'Indian Rupee ' + result.trim() + ' Only';
}

/**
 * Formats a number to Indian currency string (e.g., 15000 -> ₹ 15,000).
 * @param {number} amount - The numeric amount.
 * @returns {string} The formatted currency string.
 */
function formatCurrency(amount) {
    if (isNaN(amount)) amount = 0;
    return `₹ ${Math.floor(amount).toLocaleString('en-IN')}`;
}

/**
 * Helper to get a DOM element value safely.
 */
function getElementValue(selector) {
    const el = document.querySelector(selector);
    return el ? el.value : '';
}

// =========================================================
// --- PAYSLIP EDITOR LOGIC ---
// =========================================================

/**
 * Calculates payslip totals and saves all necessary data to localStorage.
 */
function calculatePayslipAndSave() {
    try {
        const data = {};
        
        // --- 1. Capture Employee/Summary Data ---
        data.employeeName = getElementValue('#employeeNameInput');
        data.employeeID = getElementValue('#employeeIDInput');
        data.payPeriod = getElementValue('#payPeriodInput');
        data.paidDays = parseInt(getElementValue('#paidDays')) || 0;
        data.lopDays = parseInt(getElementValue('#lopDays')) || 0;
        data.paymentDate = getElementValue('#paymentDateInput');
        
        // FIX: Get payslip month from payment date, not static display
        const paymentDate = new Date(data.paymentDate);
        if (!isNaN(paymentDate)) {
            data.payslipMonth = paymentDate.toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric' 
            }).toUpperCase();
        } else {
            // Fallback to current month if date is invalid
            data.payslipMonth = new Date().toLocaleDateString('en-US', { 
                month: 'long', 
                year: 'numeric' 
            }).toUpperCase();
        }

        // Update the display element
        document.getElementById('payslipMonthDisplay').textContent = data.payslipMonth;

        // --- 2. Capture Earnings ---
        const earnings = {
            basic: parseInt(getElementValue('#basicEarning')) || 0,
            incentive: parseInt(getElementValue('#incentiveEarning')) || 0
        };
        data.earnings = earnings;

        // --- 3. Capture Deductions ---
        const deductions = {
            incomeTax: parseInt(getElementValue('#incomeTaxDeduction')) || 0
        };
        data.deductions = deductions;

        // --- 4. Perform Calculations ---
        const grossEarnings = Object.values(earnings).reduce((sum, amount) => sum + amount, 0);
        const totalDeduction = Object.values(deductions).reduce((sum, amount) => sum + amount, 0);
        const totalNetPayable = grossEarnings - totalDeduction;

        data.grossEarnings = grossEarnings;
        data.totalDeduction = totalDeduction;
        data.totalNetPayable = totalNetPayable;
        data.amountInWords = convertNumberToWords(totalNetPayable);

        // --- 5. Update Editor Display ---
        document.getElementById('grossEarningsDisplay').textContent = formatCurrency(grossEarnings);
        document.getElementById('totalDeductionDisplay').textContent = formatCurrency(totalDeduction);
        document.getElementById('netPayableDisplay').textContent = formatCurrency(totalNetPayable);
        document.getElementById('amountInWordsText').textContent = data.amountInWords;
        
        // --- 6. Save Data ---
        localStorage.setItem('payslipData', JSON.stringify(data));
    } catch (error) {
        console.error('Error in calculatePayslipAndSave:', error);
    }
}

// =========================================================
// --- PAYSLIP PREVIEW LOGIC ---
// =========================================================

/**
 * Populates the preview page elements using data from localStorage.
 */
function loadPayslipPreview() {
    try {
        const storedData = localStorage.getItem('payslipData');
        if (!storedData) {
            alert('No payslip data found. Please generate a payslip first.');
            window.location.href = 'editor.html';
            return;
        }
        
        const data = JSON.parse(storedData);
        
        // Helper to format date string
        const formatDate = (dateString) => {
            if (!dateString) return '';
            try {
                return new Date(dateString).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
            } catch {
                return dateString;
            }
        };
        
        // --- Populate Summary ---
        document.getElementById('previewPayslipMonth').textContent = data.payslipMonth || 'N/A';
        document.getElementById('previewEmployeeName').textContent = data.employeeName || 'N/A';
        document.getElementById('previewAckEmployeeName').textContent = data.employeeName || 'N/A';
        document.getElementById('previewEmployeeID').textContent = data.employeeID || 'N/A';
        document.getElementById('previewPayPeriod').textContent = data.payPeriod || 'N/A';
        document.getElementById('previewPaidDays').textContent = data.paidDays || 0;
        document.getElementById('previewLopDays').textContent = data.lopDays || 0;
        document.getElementById('previewPaymentDate').textContent = formatDate(data.paymentDate) || 'N/A';
        
        // --- Populate Earnings ---
        document.getElementById('previewBasicEarning').textContent = formatCurrency(data.earnings.basic);
        document.getElementById('previewIncentiveEarning').textContent = formatCurrency(data.earnings.incentive);
        document.getElementById('previewGrossEarnings').textContent = formatCurrency(data.grossEarnings);

        // --- Populate Deductions ---
        document.getElementById('previewIncomeTaxDeduction').textContent = formatCurrency(data.deductions.incomeTax);
        document.getElementById('previewTotalDeduction').textContent = formatCurrency(data.totalDeduction);

        // --- Populate Totals ---
        document.getElementById('previewNetPayable').textContent = formatCurrency(data.totalNetPayable);
        document.getElementById('previewAmountInWords').textContent = data.amountInWords;
        
        // FIX: Ensure proper print layout by triggering a reflow
        setTimeout(() => {
            document.body.classList.add('print-ready');
        }, 100);
        
    } catch (error) {
        console.error('Error in loadPayslipPreview:', error);
        alert('Error loading payslip data.');
    }
}

/**
 * Handles the PDF download functionality using html2pdf.js, configured for A4.
 */
function downloadPayslip() {
    try {
        const element = document.getElementById('payslipContent');
        const filename = `Payslip_${document.getElementById('previewEmployeeID').textContent}_${document.getElementById('previewPayslipMonth').textContent}.pdf`;

        const opt = {
            margin: 10,
            filename: filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, logging: true, dpi: 192, letterRendering: true },
            // Explicitly set format to 'a4' for PDF generation
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } 
        };

        html2pdf().set(opt).from(element).save();
    } catch (error) {
        console.error('Error in downloadPayslip:', error);
        alert('Error generating PDF. Please try again.');
    }
}

// =========================================================
// --- APPLICATION INITIALIZATION & EVENT LISTENERS ---
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. LOGIN FORM HANDLER (for index.html) ---
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            // Test Credentials: testuser@vetri.in / Pass@123
            if (username === "testuser@vetri.in" && password === "Pass@123") {
                alert('Login Successful! Redirecting to Payslip Editor.');
                window.location.href = 'editor.html'; 
            } else {
                alert('Invalid Credentials. Please try again.');
            }
        });
    }

    // --- 2. PAYSLIP EDITOR HANDLERS (for editor.html) ---
    if (document.querySelector('.payslip-editor-page')) {
        // Select all inputs relevant to calculation or saving
        const dataInputs = document.querySelectorAll('.earning-item, .deduction-item, #paidDays, #lopDays, #employeeNameInput, #employeeIDInput, #payPeriodInput, #paymentDateInput');
        
        dataInputs.forEach(input => {
            // Run calculation and save whenever an input amount changes
            input.addEventListener('input', calculatePayslipAndSave);
        });

        // Add IDs to the inputs for safe JavaScript targeting if they don't have them
        const nameInput = document.querySelector('input[type="text"][value="Yedidiyah Cherub"]');
        const idInput = document.querySelector('input[type="text"][value="1122334455"]');
        const periodInput = document.querySelector('input[type="text"][value="Sep 1, 2025 - Sep 30, 2025"]');
        const dateInput = document.querySelector('input[type="date"][value="2025-10-15"]');
        
        if (nameInput && !nameInput.id) nameInput.id = 'employeeNameInput';
        if (idInput && !idInput.id) idInput.id = 'employeeIDInput';
        if (periodInput && !periodInput.id) periodInput.id = 'payPeriodInput';
        if (dateInput && !dateInput.id) dateInput.id = 'paymentDateInput';

        // Initial run on page load
        calculatePayslipAndSave();
        
        // Listener for 'Generate Payslip' button(s)
        document.querySelectorAll('.generate-btn, .generate-payslip-footer').forEach(button => {
            button.addEventListener('click', () => {
                // Final save before redirecting
                calculatePayslipAndSave();
                window.location.href = 'preview.html'; 
            });
        });
        
        // Add listener for Logout
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('payslipData'); // Clear stored data
                window.location.href = 'index.html'; 
            });
        }
    }

    // --- 3. PAYSLIP PREVIEW HANDLERS (for preview.html) ---
    if (document.querySelector('.payslip-preview-page')) {
        
        loadPayslipPreview();

        // Handle Print button
        const printBtn = document.querySelector('.print-btn');
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                window.print(); // Triggers the native browser print dialog
            });
        }

        // Handle Download button (PDF)
        const downloadBtn = document.querySelector('.download-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', downloadPayslip);
        }

        // Add listener for Logout
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('payslipData'); // Clear stored data
                window.location.href = 'index.html'; 
            });
        }
    }
});