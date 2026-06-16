/* ===================================
   AUTH.JS - Firebase Authentication System
   =================================== */

import { auth, db } from './firebase.js';
import * as Config from './config.js';
// import { defaultUsers } from './config.js';

// Retrieve default users from config, falling back to an empty array if not defined
const defaultUsers = Config.defaultUsers || [];
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { signOut, createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

// Initialize default users in Firestore only (no Firebase Auth accounts)
/**
 * Initialize default users in Firestore from config.js.
 * This runs on page load and ensures that if Firestore is empty (or missing these IDs), 
 * the database is seeded with the initial set of users.
 */
export async function initializeUsers() {
    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);
        const existingUsers = querySnapshot.docs.map(doc => doc.data());

        // Using defaultUsers imported from config.js to avoid duplication
        let addedCount = 0;
        for (const user of defaultUsers) {
            const alreadyExists = existingUsers.some(existing => existing.erpId === user.erpId);

            if (!alreadyExists) {
                try {
                    // Generate a default email if none exists (required for Firebase Auth)
                    const email = user.email || `${user.erpId}@sankalp.edu`;

                    // 1. Create Firebase Auth account
                    let userCredential;
                    try {
                        userCredential = await createUserWithEmailAndPassword(auth, email, user.password);
                    } catch (authError) {
                        // Account might already exist in Auth but not Firestore
                        console.warn('Auth account exists or error for the provided ID.');
                    }

                    // 2. Add to Firestore
                    await addDoc(collection(db, 'users'), {
                        ...user,
                        email: email,
                        uid: userCredential ? userCredential.user.uid : null,
                        createdAt: new Date().toISOString()
                    });
                    addedCount++;
                } catch (error) {
                    console.error('Error adding user to Firestore:', error);
                }
            }
        }

        if (addedCount > 0) {
            // Success initialization message (optional)
        }
    } catch (error) {
        // Silently handle error or use a structured logger
    }
}

/**
 * Get all users from Firestore.
 * This is the primary source of truth for the application.
 * @returns {Promise<Array>} List of user objects from Firestore.
 */
export async function getUsers() {
    try {
        const querySnapshot = await getDocs(collection(db, 'users'));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting users:', error);
        return [];
    }
}

/**
 * Login user by checking provided ERP ID and password against Firestore user documents.
 * @param {string} erpId - The ERP ID entered by user.
 * @param {string} password - The password entered by user.
 * @returns {Promise<Object>} Success status and message.
 */
export async function loginUser(erpId, password) {
    try {
        // Fetch users from Firestore - Ensuring Firestore is the source of truth
        const users = await getUsers();
        const user = users.find(u => u.erpId === erpId);

        if (!user) {
            return { success: false, message: 'Invalid ERP ID' };
        }

        // Direct password comparison for simplicity (in a real app, use hashed passwords)
        if (user.password !== password) {
            return { success: false, message: 'Invalid password' };
        }

        // NEW: Officially sign in to Firebase Auth (Required for Security Rules)
        const email = user.email || `${user.erpId}@sankalp.edu`;
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (authError) {
            console.error('Firebase Auth sign-in failed.');

            // Safer handling for newer Firebase credential mapping
            const isNoUser = authError.code === 'auth/user-not-found' || authError.code === 'auth/invalid-credential';
            
            if (isNoUser) {
                try {
                    console.log('Attempting to auto-create missing Auth account...');
                    await createUserWithEmailAndPassword(auth, email, password);
                    // Successfully created and signed in
                } catch (createError) {
                    console.error('Auth account auto-creation failed.');
                    
                    // Specific handling for common sync failures
                    let specificMsg = 'Database sync error (' + createError.code + ').';
                    
                    if (createError.code === 'auth/email-already-in-use') {
                        specificMsg = 'Security sync mismatch. Your credentials in the database do not match your existing auth account. Please contact Admin to reset your password.';
                    } else if (createError.code === 'auth/weak-password') {
                        specificMsg = 'Security error: Password must be at least 6 characters long for sync.';
                    } else if (createError.code === 'auth/invalid-email') {
                        specificMsg = 'Security error: The generated email for this ERP is invalid.';
                    }
                    
                    return { success: false, message: specificMsg + ' Please contact admin.' };
                }
            } else {
                return { success: false, message: 'Authentication service error: ' + authError.code };
            }
        }

        // Store user details in session (LocalStorage)
        const session = {
            erpId: user.erpId,
            name: user.name,
            type: user.type,
            department: user.department,
            degree: user.degree,
            year: user.year,
            role: user.role,
            loginTime: new Date().toISOString()
        };

        localStorage.setItem('sankalp_session', JSON.stringify(session));
        return { success: true };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Login failed' };
    }
}

/**
 * Retrieve the current active session from LocalStorage.
 * @returns {Object|null} Parsed session object or null if not found.
 */
export function getCurrentSession() {
    const sessionStr = localStorage.getItem('sankalp_session');
    if (sessionStr) {
        try {
            return JSON.parse(sessionStr);
        } catch (error) {
            console.error('Error parsing session:', error);
            return null;
        }
    }
    return null;
}



/**
 * Check if a user is currently logged in.
 */
export function isLoggedIn() {
    return getCurrentSession() !== null;
}

/**
 * Check if the active user is an admin.
 */
export function isAdmin() {
    const session = getCurrentSession();
    return session && (session.type === 'admin' || session.type === 'master');
}

// Logout user
export async function logoutUser() {
    try {
        await signOut(auth);
        localStorage.removeItem('sankalp_session');
        window.location.href = 'login.html';
    } catch (error) {
        localStorage.removeItem('sankalp_session');
        window.location.href = 'login.html';
    }
}

/**
 * Protect a page by checking the session and optionally a required user type.
 * Redirects to login.html if validation fails.
 */
export function protectPage(requiredType = null) {
    const session = getCurrentSession();

    if (!session) {
        window.location.href = 'login.html';
        return false;
    }

    // Allow master to bypass type restrictions
    if (requiredType && session.type !== requiredType && session.type !== 'master') {
        window.location.href = 'login.html';
        return false;
    }

    return true;
}

/* === User Management Helpers === */

/**
 * Check if the active user is a master user.
 */
export function isMaster() {
    const session = getCurrentSession();
    return session && session.type === 'master';
}

/**
 * Add a new user to Firestore and create a corresponding Firebase Auth account.
 */
export async function addUser(user) {
    try {
        const users = await getUsers();
        if (users.find(u => u.erpId === user.erpId)) {
            return { success: false, message: 'ERP ID already exists' };
        }

        // Create Firebase Auth account for email-based login (if needed later)
        const userCredential = await createUserWithEmailAndPassword(auth, user.email, user.password);

        // Add user profile to Firestore
        await addDoc(collection(db, 'users'), {
            uid: userCredential.user.uid,
            ...user,
            createdAt: new Date().toISOString()
        });

        return { success: true };
    } catch (error) {
        console.error('Error adding user:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Update an existing user's data in Firestore.
 */
export async function updateUser(erpId, updatedData) {
    try {
        const users = await getUsers();
        const userDoc = users.find(u => u.erpId === erpId);

        if (!userDoc) {
            return { success: false, message: 'User not found' };
        }

        const userRef = doc(db, 'users', userDoc.id);
        await updateDoc(userRef, {
            ...updatedData,
            updatedAt: new Date().toISOString()
        });

        return { success: true };
    } catch (error) {
        console.error('Error updating user:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Delete a user from Firestore by ERP ID.
 */
export async function deleteUser(erpId) {
    try {
        const users = await getUsers();
        const userDoc = users.find(u => u.erpId === erpId);

        if (userDoc) {
            await deleteDoc(doc(db, 'users', userDoc.id));
        }

        return { success: true };
    } catch (error) {
        console.error('Error deleting user:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Get a specific user by ERP ID.
 */
export async function getUserByErp(erpId) {
    const users = await getUsers();
    return users.find(u => u.erpId === erpId) || null;
}

// Initialize users on page load
initializeUsers();

// Set up Firebase auth state listener
onAuthStateChanged(auth, (user) => {
    if (!user) {
        // Clear session if Firebase auth is lost unexpectedly
        localStorage.removeItem('sankalp_session');
    }
});

// Make functions available globally for inline scripts
window.loginUser = loginUser;
window.getCurrentSession = getCurrentSession;
window.isLoggedIn = isLoggedIn;
window.isAdmin = isAdmin;
window.logoutUser = logoutUser;
window.protectPage = protectPage;
window.isMaster = isMaster;
window.addUser = addUser;
window.updateUser = updateUser;
window.deleteUser = deleteUser;
window.getUserByErp = getUserByErp;
window.getUsers = getUsers;