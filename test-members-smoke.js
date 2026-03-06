// Smoke test using jsdom to simulate browser for members UI
const fs = require('fs');
const { JSDOM } = require('jsdom');

const adminHtml = fs.readFileSync('admin-dashboard.html', 'utf8');
const authJs = fs.readFileSync('auth.js', 'utf8');
const storageJs = fs.readFileSync('storage.js', 'utf8');

// Inject helper to mock browser APIs early
const preamble = `
<script>
// Minimal browser shims for test environment
window.localStorage = (function(){ const s={}; return { getItem: (k) => (k in s ? s[k] : null), setItem: (k,v) => { s[k]=v; }, removeItem: (k) => { delete s[k]; } }; })();
window.alert = () => {};
window.confirm = () => true;
window.prompt = () => null;
function protectPage(){ return true; }
// Stubs used by admin inline script
window.getCurrentSession = () => ({ name: 'Test Admin', role: 'Admin', type: 'admin' });
window.isAdmin = () => true;
window.isMaster = () => false;
// Stubs used by the admin page overview before real scripts load
window.getAllProjects = () => [];
window.getUsers = () => [];
window.getProjectsCount = () => 0;
</script>
`;

let injected = adminHtml.replace('<head>', `<head>${preamble}`);

// Append storage/auth/test harness at the end of body
injected = injected.replace('</body>', `
<script>${storageJs}</script>
<script>${authJs}</script>
<script>
// Run a basic smoke test after DOM loads
window.addEventListener('DOMContentLoaded', () => {
    try {
        // Initialize sample data
        try { initializeUsers(); } catch(e) { /* ignore if localStorage not writable in test env */ }

        // Provide a sample user set for deterministic rendering (workaround for localStorage in jsdom)
        const sampleUsers = [
            { erpId: 'ADM001', name: 'Dr. Anil Patil', type: 'admin', role: 'Faculty Coordinator', email: 'anil@dypatil.edu' },
            { erpId: 'FAC001', name: 'Dr. Seema Joshi', type: 'faculty', role: 'Faculty Mentor', department: 'Computer Science', email: 'seema.joshi@dypatil.edu' },
            { erpId: 'CORE001', name: 'Amit Kumar', type: 'core', role: 'Lead', department: 'AI/ML', year: 'TY' },
            { erpId: 'STU001', name: 'Rahul Sharma', type: 'student', year: 'SY' }
        ];
        window.getUsers = () => sampleUsers;

        // Call loadMembers (should exist)
        if (typeof loadMembers !== 'function') {
            console.error('loadMembers not found');
            return;
        }
        loadMembers();

        // Find first Edit button
        const editBtn = document.querySelector('.member-controls .btn-secondary');
        if (!editBtn) {
            console.log('No edit button found (no members or not allowed)');
        } else {
            editBtn.click();
            // After click, editMode should be set and memberErp should be disabled
            const em = document.getElementById('editMode').value;
            const erpInput = document.getElementById('memberErp');
            console.log('Edit click set editMode:', em);
            console.log('memberErp disabled:', erpInput.disabled);
        }

        // Call renderPublicMembers if present
        if (typeof renderPublicMembers === 'function') {
            try {
                renderPublicMembers();
                const publicCards = document.querySelectorAll('#publicFacultyMembers .member-card, #publicCoreMembers .member-card');
                console.log('Public cards count (faculty/core):', publicCards.length);
                if (publicCards[0]) {
                    const html = publicCards[0].innerHTML;
                    const hasERP = html.indexOf('ERP:') !== -1;
                    console.log('Public card contains ERP?', hasERP);
                }
            } catch (e) {
                console.log('renderPublicMembers not available in this context');
            }
        }

    } catch (err) {
        console.error('Smoke test error', err);
    }
});
</script>
</body>`);

const dom = new JSDOM(injected, { runScripts: 'dangerously', resources: 'usable' });

// Wait a little for scripts to execute
setTimeout(() => {
    console.log('Smoke test completed (check logs above)');
    process.exit(0);
}, 1000);
