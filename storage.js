/* ===================================
   STORAGE.JS - Firebase Firestore Management
   Handles saving and retrieving projects
   =================================== */

import { db } from './firebase.js';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, orderBy } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

/**
 * Save a new project to Firestore.
 * @param {Object} project - Project object containing all project details
 * @returns {Promise<boolean>} - Returns true if save was successful
 */
export async function saveProject(project) {
    try {
        const docRef = await addDoc(collection(db, 'projects'), {
            ...project,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

        console.log('Project saved successfully:', project.title, 'ID:', docRef.id);
        return true;
    } catch (error) {
        console.error('Error saving project:', error);
        alert('Failed to save project. Please try again.');
        return false;
    }
}

/**
 * Get all projects from Firestore.
 * @returns {Promise<Array>} - Array of project objects
 */
export async function getAllProjects() {
    try {
        const querySnapshot = await getDocs(collection(db, 'projects'));
        return querySnapshot.docs.map(doc => ({
            ...doc.data(),
            id: doc.id
        }));
    } catch (error) {
        console.error('Error reading projects:', error);
        return [];
    }
}

/**
 * Get a single project by ID from Firestore.
 * @param {string} id - Project ID (Firestore document ID)
 * @returns {Promise<Object|null>} - Project object or null if not found
 */
export async function getProjectById(id) {
    try {
        const projects = await getAllProjects();
        return projects.find(project => project.id === id) || null;
    } catch (error) {
        console.error('Error getting project by ID:', error);
        return null;
    }
}

/**
 * Update an existing project in Firestore.
 * @param {string} id - Project ID to update
 * @param {Object} updatedData - New project data
 * @returns {Promise<boolean>} - Returns true if update was successful
 */
export async function updateProject(id, updatedData) {
    try {
        const projectRef = doc(db, 'projects', id);
        await updateDoc(projectRef, {
            ...updatedData,
            updatedAt: new Date().toISOString()
        });

        console.log('Project updated successfully');
        return true;
    } catch (error) {
        console.error('Error updating project:', error);
        return false;
    }
}

/**
 * Delete a project by ID from Firestore.
 * @param {string} id - Project ID to delete
 * @returns {Promise<boolean>} - Returns true if deletion was successful
 */
export async function deleteProject(id) {
    try {
        await deleteDoc(doc(db, 'projects', id));
        console.log('Project deleted successfully');
        return true;
    } catch (error) {
        console.error('Error deleting project:', error);
        return false;
    }
}

/**
 * Soft-delete (mark deleted) a project so it can be restored.
 * @param {string} id - Project ID
 * @returns {Promise<boolean>}
 */
export async function markProjectDeleted(id) {
    return await updateProject(id, {
        deleted: true,
        deletedAt: new Date().toISOString()
    });
}

/**
 * Restore a soft-deleted project in Firestore.
 */
export async function restoreProject(id) {
    return await updateProject(id, {
        deleted: false,
        deletedAt: null
    });
}

/**
 * Publish a draft project (change status to pending).
 */
export async function publishProject(id) {
    return await updateProject(id, { status: 'pending' });
}

/**
 * Retrieve active projects from Firestore (exclude deleted and drafts).
 */
export async function getActiveProjects() {
    const projects = await getAllProjects();
    return projects.filter(p => !p.deleted && p.status !== 'draft');
}

/**
 * Retrieve trashed (soft-deleted) projects from Firestore.
 */
export async function getTrashedProjects() {
    const projects = await getAllProjects();
    return projects.filter(p => p.deleted);
}

/**
 * Clear all projects (use with caution!)
 * @returns {Promise<boolean>} - Returns true if clear was successful
 */
export async function clearAllProjects() {
    try {
        const projects = await getAllProjects();
        const deletePromises = projects.map(project => deleteDoc(doc(db, 'projects', project.id)));
        await Promise.all(deletePromises);
        console.log('All projects cleared');
        return true;
    } catch (error) {
        console.error('Error clearing projects:', error);
        return false;
    }
}

/**
 * Get projects count from Firestore.
 * @returns {Promise<number>} - Total number of projects
 */
export async function getProjectsCount() {
    const projects = await getAllProjects();
    return projects.length;
}

/**
 * Search projects by keyword in Firestore.
 * @param {string} keyword - Search term
 * @returns {Promise<Array>} - Filtered array of projects
 */
export async function searchProjects(keyword) {
    const projects = await getAllProjects();
    const lowerKeyword = keyword.toLowerCase();

    return projects.filter(project => {
        return (
            project.title.toLowerCase().includes(lowerKeyword) ||
            project.studentName.toLowerCase().includes(lowerKeyword) ||
            project.description.toLowerCase().includes(lowerKeyword) ||
            (Array.isArray(project.techStack) &&
                project.techStack.some(tech => tech.toLowerCase().includes(lowerKeyword)))
        );
    });
}

/**
 * Get projects by academic year from Firestore.
 * @param {string} year - Academic year (FY, SY, TY)
 * @returns {Promise<Array>} - Filtered array of projects
 */
export async function getProjectsByYear(year) {
    const projects = await getAllProjects();
    return projects.filter(project => project.year === year);
}

/**
 * Initialize sample projects (for demonstration).
 * Only runs if no projects exist.
 */
export async function initializeSampleProjects() {
    try {
        // Fetch existing projects to check for specific titles
        const existingProjects = await getAllProjects();

        // Sample projects for demonstration
        const sampleProjects = [
            {
                title: "College Website Management System",
                studentName: "Rahul Sharma",
                erpId: "STU001",
                department: "Computer Science",
                degree: "BSc",
                year: "TY",
                description: "A comprehensive web-based system for managing college information, student records, and faculty details. Features include student registration, attendance tracking, and result management.",
                githubLink: "https://github.com",
                techStack: ["HTML/CSS", "JavaScript", "PHP", "MySQL"],
                status: "approved",
                submittedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                title: "E-Learning Platform",
                studentName: "Priya Patel",
                erpId: "STU002",
                department: "Information Technology",
                degree: "BCA",
                year: "SY",
                description: "An interactive online learning platform with video lectures, quizzes, and progress tracking. Students can enroll in courses and track their learning journey.",
                githubLink: "https://github.com",
                techStack: ["React", "Node.js", "MongoDB"],
                status: "approved",
                submittedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                title: "Library Management System",
                studentName: "Amit Kumar",
                erpId: "STU001",
                department: "Computer Science",
                degree: "BSc",
                year: "TY",
                description: "A digital solution for managing library operations including book cataloging, member management, and book issue/return tracking with automated fine calculation.",
                githubLink: "",
                techStack: ["Python", "Java", "MySQL"],
                status: "pending",
                submittedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];

        // Save sample projects only if they don't already exist (matching by title)
        for (const sample of sampleProjects) {
            const alreadyExists = existingProjects.some(p => p.title.toLowerCase() === sample.title.toLowerCase());
            if (!alreadyExists) {
                await saveProject(sample);
                console.log(`Initialized sample project: ${sample.title}`);
            }
        }
    } catch (error) {
        console.error('Error initializing sample projects:', error);
    }
}

// Initialize sample projects when script loads (only if needed)
// Comment out this line if you don't want sample data
// DISABLED: This was creating duplicate projects on every page load
// initializeSampleProjects();

// Make functions available globally for inline scripts
window.saveProject = saveProject;
window.getAllProjects = getAllProjects;
window.getProjectById = getProjectById;
window.updateProject = updateProject;
window.deleteProject = deleteProject;
window.getActiveProjects = getActiveProjects;
window.getTrashedProjects = getTrashedProjects;
window.getProjectsCount = getProjectsCount;
window.searchProjects = searchProjects;
window.getProjectsByYear = getProjectsByYear;
window.markProjectDeleted = markProjectDeleted;
window.restoreProject = restoreProject;
window.publishProject = publishProject;