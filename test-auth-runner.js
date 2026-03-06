// Quick Node-based tests for auth.js functions
const fs = require('fs');
const vm = require('vm');

// Simple in-memory localStorage mock
const storage = {};
const localStorage = {
  getItem: (k) => (k in storage ? storage[k] : null),
  setItem: (k, v) => { storage[k] = v; },
  removeItem: (k) => { delete storage[k]; }
};

// Minimal console
const sandbox = { localStorage, console };

// Load auth.js
const code = fs.readFileSync('auth.js', 'utf8');
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

// Expose functions
const getUsers = sandbox.getUsers;
const addUser = sandbox.addUser;
const updateUser = sandbox.updateUser;
const deleteUser = sandbox.deleteUser;
const reorderUsers = sandbox.reorderUsers;
const getUserByErp = sandbox.getUserByErp;
const initializeUsers = sandbox.initializeUsers;

console.log('Initial users count:', getUsers().length);

// Test add user
let res = addUser({ erpId: 'TST001', password: 'tpass', name: 'Test User', type: 'student' });
console.log('Add TST001:', res);
console.log('Users count after add:', getUsers().length);

// Test duplicate add
res = addUser({ erpId: 'TST001', password: 'x', name: 'Dup', type: 'student' });
console.log('Add duplicate TST001:', res);

// Test update user (change name)
res = updateUser('TST001', { name: 'Test User Updated' });
console.log('Update TST001 name:', res, getUserByErp('TST001').name);

// Test delete user
res = deleteUser('TST001');
console.log('Delete TST001:', res, 'exists after delete?', !!getUserByErp('TST001'));

// Test reorder: add three users and reorder
addUser({ erpId: 'A1', password: 'p', name: 'A1', type: 'student' });
addUser({ erpId: 'A2', password: 'p', name: 'A2', type: 'student' });
addUser({ erpId: 'A3', password: 'p', name: 'A3', type: 'student' });
console.log('Before reorder:', getUsers().map(u=>u.erpId));
// Attempt invalid reorder (partial array) - should fail
let partial = [ getUsers()[2], getUsers()[1], getUsers()[0] ];
let rr = reorderUsers(partial);
console.log('Partial reorder attempt result:', rr);
console.log('Users after partial attempt (should be unchanged):', getUsers().map(u=>u.erpId));

// Valid reorder: swap two entire users
const full = getUsers();
full.reverse();
rr = reorderUsers(full);
console.log('Full reverse reorder result:', rr, 'after:', getUsers().map(u=>u.erpId));

console.log('All tests finished');
