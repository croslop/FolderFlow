// Templates definition
const TEMPLATES = {
    standard: {
        title: "Standart Kurgu",
        folders: [
            "01_Footage",
            "01_Footage/A_Cam",
            "01_Footage/B_Cam",
            "02_Audio",
            "02_Audio/Music",
            "02_Audio/SFX",
            "02_Audio/Voiceover",
            "03_Assets",
            "03_Assets/Graphics",
            "03_Assets/Fonts",
            "03_Assets/Overlays",
            "04_Projects",
            "04_Projects/Premiere",
            "04_Projects/Resolve",
            "04_Projects/AfterEffects",
            "05_Exports",
            "05_Exports/Drafts",
            "05_Exports/Final",
            "06_Documents",
            "06_Documents/Script",
            "06_Documents/Storyboard"
        ]
    },
    social: {
        title: "Sosyal Medya",
        folders: [
            "Footage",
            "Images",
            "Audio",
            "Assets",
            "Exports"
        ]
    },
    minimal: {
        title: "Minimalist",
        folders: [
            "Footage",
            "Exports"
        ]
    }
};

// Application State
let selectedDirectoryHandle = null;
let activeTemplateKey = 'standard';
let activeEditorKey = 'none';

// DOM Elements
const dropZone = document.getElementById('drop-zone');
const btnSelectFolder = document.getElementById('btn-select-folder');
const folderInfo = document.getElementById('folder-info');
const folderNameEl = document.getElementById('folder-name');
const btnChangeFolder = document.getElementById('btn-change-folder');

const stepTemplateSec = document.getElementById('step-template');
const stepActionSec = document.getElementById('step-action');
const templateCards = document.querySelectorAll('.template-card');
const editorOptions = document.querySelectorAll('.editor-option');

const treeViewEl = document.getElementById('tree-view');
const btnCreateStructure = document.getElementById('btn-create-structure');
const btnText = btnCreateStructure.querySelector('.btn-text');
const btnLoader = btnCreateStructure.querySelector('.btn-loader');

const successModal = document.getElementById('success-modal');
const successMessage = document.getElementById('success-message');
const btnModalClose = document.getElementById('btn-modal-close');
const confettiContainer = document.getElementById('confetti-container');

const confirmMoveModal = document.getElementById('confirm-move-modal');
const btnMoveYes = document.getElementById('btn-move-yes');
const btnMoveNo = document.getElementById('btn-move-no');

// Initial Setup
document.addEventListener('DOMContentLoaded', () => {
    updateTreeView();
    setupEventListeners();
});

function setupEventListeners() {
    // Select Folder Event
    const handleFolderSelect = async () => {
        try {
            // Request user to pick a directory
            selectedDirectoryHandle = await window.showDirectoryPicker({
                mode: 'readwrite'
            });
            
            // Show folder name
            folderNameEl.textContent = selectedDirectoryHandle.name;
            
            // Toggle visibility
            dropZone.classList.add('hidden');
            folderInfo.classList.remove('hidden');
            
            // Enable next steps
            stepTemplateSec.classList.remove('disabled');
            stepActionSec.classList.remove('disabled');
            btnCreateStructure.classList.remove('disabled');
            
            // Update preview tree using actual directory name
            updateTreeView();
        } catch (error) {
            console.warn('Folder selection aborted or failed:', error);
        }
    };

    btnSelectFolder.addEventListener('click', handleFolderSelect);
    dropZone.addEventListener('click', (e) => {
        if (e.target !== btnSelectFolder) {
            handleFolderSelect();
        }
    });

    // Change Folder Event
    btnChangeFolder.addEventListener('click', handleFolderSelect);

    // Template Selection Events
    templateCards.forEach(card => {
        card.addEventListener('click', () => {
            templateCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            
            activeTemplateKey = card.getAttribute('data-template');
            updateTreeView();
        });
    });

    // Editor Selection Events
    editorOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            editorOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            
            activeEditorKey = opt.getAttribute('data-editor');
            updateTreeView();
        });
    });

    // Create Folders Event
    btnCreateStructure.addEventListener('click', async () => {
        if (!selectedDirectoryHandle || btnCreateStructure.classList.contains('disabled')) return;
        
        setLoadingState(true);
        
        try {
            const template = TEMPLATES[activeTemplateKey];
            
            // Process folder creation
            for (const folderPath of template.folders) {
                await createDirectoryRecursive(selectedDirectoryHandle, folderPath);
            }
            
            // Process project file creation
            if (activeEditorKey !== 'none') {
                await createProjectFile(
                    selectedDirectoryHandle, 
                    selectedDirectoryHandle.name, 
                    activeTemplateKey, 
                    activeEditorKey
                );
            }
            
            setLoadingState(false);
            
            // Check for loose files that can be moved
            const looseFiles = await getLooseFiles(selectedDirectoryHandle);
            const movableFiles = looseFiles.filter(file => {
                if (EXCLUDED_FILES.has(file.name.toLowerCase())) return false;
                const target = getTargetFolderForFile(file.name, activeTemplateKey);
                return target !== null;
            });
            
            if (movableFiles.length > 0) {
                // Show move confirmation modal
                confirmMoveModal.classList.remove('hidden');
                
                // Handle YES click
                const handleYes = async () => {
                    confirmMoveModal.classList.add('hidden');
                    setLoadingState(true);
                    try {
                        const movedCount = await moveFilesToFolders(selectedDirectoryHandle, movableFiles, activeTemplateKey);
                        setLoadingState(false);
                        showSuccess(movedCount);
                    } catch (err) {
                        console.error('Error moving files:', err);
                        setLoadingState(false);
                        showSuccess(0);
                    }
                    cleanup();
                };
                
                // Handle NO click
                const handleNo = () => {
                    confirmMoveModal.classList.add('hidden');
                    showSuccess(0);
                    cleanup();
                };
                
                const cleanup = () => {
                    btnMoveYes.removeEventListener('click', handleYes);
                    btnMoveNo.removeEventListener('click', handleNo);
                };
                
                btnMoveYes.addEventListener('click', handleYes);
                btnMoveNo.addEventListener('click', handleNo);
                
            } else {
                // No movable files found, proceed to normal success screen
                showSuccess(0);
            }
            
        } catch (error) {
            console.error('Error creating folder structure:', error);
            alert('Klasörler oluşturulurken bir hata meydana geldi. Tarayıcı izinlerini kontrol edin.');
            setLoadingState(false);
        }
    });

    // Modal Close
    btnModalClose.addEventListener('click', () => {
        successModal.classList.add('hidden');
        clearConfetti();
    });
}

// Helper: Recursively create folder paths
async function createDirectoryRecursive(parentHandle, path) {
    const parts = path.split('/');
    let currentHandle = parentHandle;
    
    for (const part of parts) {
        if (part.trim() === '') continue;
        currentHandle = await currentHandle.getDirectoryHandle(part, { create: true });
    }
}

// Helper: Create empty video editor project files
async function createProjectFile(parentHandle, projectName, templateKey, editorKey) {
    const extensions = {
        premiere: '.prproj',
        resolve: '.drp',
        aftereffects: '.aep'
    };
    
    const ext = extensions[editorKey];
    if (!ext) return;
    
    const fileName = `${projectName}${ext}`;
    let targetFolderHandle = parentHandle;
    
    if (templateKey === 'standard') {
        const folderMap = {
            premiere: '04_Projects/Premiere',
            resolve: '04_Projects/Resolve',
            aftereffects: '04_Projects/AfterEffects'
        };
        const folderPath = folderMap[editorKey];
        const parts = folderPath.split('/');
        
        for (const part of parts) {
            targetFolderHandle = await targetFolderHandle.getDirectoryHandle(part, { create: false });
        }
    }
    
    // Create the empty file in the target folder
    const fileHandle = await targetFolderHandle.getFileHandle(fileName, { create: true });
    
    // Open writable stream and save empty content
    const writable = await fileHandle.createWritable();
    await writable.write('');
    await writable.close();
}

// Update Folder Preview Tree View
function updateTreeView() {
    const rootName = selectedDirectoryHandle ? selectedDirectoryHandle.name : "[Seçilen Proje Klasörü]";
    const template = TEMPLATES[activeTemplateKey];
    
    let html = `
        <div class="tree-item">
            <span class="tree-folder">📂</span>
            <strong>${rootName}/</strong>
        </div>
    `;

    // Copy template folders to UI items
    let items = template.folders.map(f => ({ path: f, isFile: false }));
    
    // Append project file if user selected one
    if (activeEditorKey !== 'none') {
        const extensions = {
            premiere: '.prproj',
            resolve: '.drp',
            aftereffects: '.aep'
        };
        const ext = extensions[activeEditorKey];
        
        if (activeTemplateKey === 'standard') {
            const folderMap = {
                premiere: '04_Projects/Premiere',
                resolve: '04_Projects/Resolve',
                aftereffects: '04_Projects/AfterEffects'
            };
            items.push({
                path: `${folderMap[activeEditorKey]}/${rootName}${ext}`,
                isFile: true
            });
        } else {
            items.push({
                path: `${rootName}${ext}`,
                isFile: true
            });
        }
    }

    // Sort items by path so they render in tree hierarchy order
    items.sort((a, b) => a.path.localeCompare(b.path));
    
    items.forEach(item => {
        const parts = item.path.split('/');
        const name = parts[parts.length - 1];
        const depth = parts.length;
        
        let marginStyle = '';
        let prefix = '';
        if (depth > 0) {
            marginStyle = `style="margin-left: ${depth}rem; border-left: 1px dashed rgba(255, 255, 255, 0.15); padding-left: 1rem; position: relative;"`;
            prefix = `<span style="position: absolute; left: 0; color: rgba(255, 255, 255, 0.15);">└─</span>`;
        }
        
        const icon = item.isFile ? '📄' : '📁';
        const displaySuffix = item.isFile ? '' : '/';
        const textColor = item.isFile ? 'color: var(--success-color); font-weight: 600;' : '';
        const iconColor = item.isFile ? 'color: var(--success-color);' : 'color: var(--primary-color);';
        
        html += `
            <div class="tree-item" ${marginStyle}>
                ${prefix}
                <span class="tree-folder" style="${iconColor}">${icon}</span>
                <span style="${textColor}">${name}${displaySuffix}</span>
            </div>
        `;
    });

    treeViewEl.innerHTML = html;
}

// UI Loading state management
function setLoadingState(isLoading) {
    if (isLoading) {
        btnCreateStructure.classList.add('disabled');
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
    } else {
        btnCreateStructure.classList.remove('disabled');
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}

// Success Modal and Confetti
function showSuccess(movedCount = 0) {
    const rootName = selectedDirectoryHandle ? selectedDirectoryHandle.name : "Projeniz";
    let editorInfoMsg = "";
    if (activeEditorKey !== 'none') {
        const editorNames = {
            premiere: 'Premiere Pro',
            resolve: 'DaVinci Resolve',
            aftereffects: 'After Effects'
        };
        editorInfoMsg = ` ve <strong>${editorNames[activeEditorKey]}</strong> proje dosyası`;
    }
    
    let moveMsg = "";
    if (movedCount > 0) {
        moveMsg = `<br><br>🎉 Ayrıca, ana dizindeki <strong>${movedCount} dosya</strong> ilgili klasörlere otomatik olarak taşındı!`;
    }
    
    successMessage.innerHTML = `<strong>"${rootName}"</strong> klasörünün içinde <strong>${TEMPLATES[activeTemplateKey].title}</strong> şablonu${editorInfoMsg} başarıyla oluşturuldu.${moveMsg}`;
    successModal.classList.remove('hidden');
    
    triggerConfetti();
}

function triggerConfetti() {
    clearConfetti();
    
    const colors = ['#00d2ff', '#00f5a0', '#7928ca', '#ff007f', '#ffaa00'];
    const particleCount = 75;
    
    for (let i = 0; i < particleCount; i++) {
        const confetti = document.createElement('div');
        confetti.classList.add('confetti');
        
        // Random style assignments
        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100; // screen width %
        const size = Math.random() * 6 + 6; // px
        const animationDelay = Math.random() * 2; // seconds
        const animationDuration = Math.random() * 2 + 1.5; // seconds
        
        confetti.style.backgroundColor = color;
        confetti.style.left = `${left}vw`;
        confetti.style.width = `${size}px`;
        confetti.style.height = `${size}px`;
        confetti.style.animationDelay = `${animationDelay}s`;
        confetti.style.animationDuration = `${animationDuration}s`;
        
        // Random shape variation
        if (Math.random() > 0.5) {
            confetti.style.borderRadius = '0px'; // Square confetti
        } else if (Math.random() > 0.5) {
            confetti.style.clipPath = 'polygon(50% 0%, 0% 100%, 100% 100%)'; // Triangle
        }
        
        confettiContainer.appendChild(confetti);
    }
}

function clearConfetti() {
    confettiContainer.innerHTML = '';
}

// --- Helper File Relocation Functions ---

const EXCLUDED_FILES = new Set([
    'index.html',
    'style.css',
    'app.js',
    'serve.ps1',
    'todo.md',
    'desktop.ini',
    'thumbs.db'
]);

async function getLooseFiles(directoryHandle) {
    const files = [];
    for await (const entry of directoryHandle.values()) {
        if (entry.kind === 'file') {
            files.push(entry);
        }
    }
    return files;
}

function getTargetFolderForFile(fileName, templateKey) {
    const ext = fileName.split('.').pop().toLowerCase();
    
    const videoExts = ['mp4', 'mov', 'avi', 'mkv', 'm4v', 'flv', 'wmv'];
    const audioExts = ['mp3', 'wav', 'aac', 'm4a', 'flac', 'ogg', 'wma'];
    const imageExts = ['png', 'jpg', 'jpeg', 'gif', 'svg', 'tiff', 'webp'];
    const assetExts = ['psd', 'ai', 'ae', 'otf', 'ttf', 'eps'];
    const docExts = ['txt', 'pdf', 'docx', 'xlsx', 'pptx', 'csv', 'srt', 'md', 'doc'];
    
    if (templateKey === 'standard') {
        if (videoExts.includes(ext)) return '01_Footage';
        if (audioExts.includes(ext)) return '02_Audio';
        if (imageExts.includes(ext) || assetExts.includes(ext)) return '03_Assets';
        if (docExts.includes(ext)) return '06_Documents';
    } else if (templateKey === 'social') {
        if (videoExts.includes(ext)) return 'Footage';
        if (imageExts.includes(ext)) return 'Images';
        if (audioExts.includes(ext)) return 'Audio';
        if (assetExts.includes(ext)) return 'Assets';
    } else if (templateKey === 'minimal') {
        if (videoExts.includes(ext)) return 'Footage';
    }
    return null;
}

async function moveFilesToFolders(directoryHandle, files, templateKey) {
    let movedCount = 0;
    for (const fileHandle of files) {
        if (EXCLUDED_FILES.has(fileHandle.name.toLowerCase())) continue;
        
        const targetFolderName = getTargetFolderForFile(fileHandle.name, templateKey);
        if (!targetFolderName) continue;
        
        try {
            const targetFolderParts = targetFolderName.split('/');
            let targetFolderHandle = directoryHandle;
            for (const part of targetFolderParts) {
                targetFolderHandle = await targetFolderHandle.getDirectoryHandle(part, { create: false });
            }
            
            if (typeof fileHandle.move === 'function') {
                await fileHandle.move(targetFolderHandle);
            } else {
                // Fallback: Copy & Delete
                const newFileHandle = await targetFolderHandle.getFileHandle(fileHandle.name, { create: true });
                const file = await fileHandle.getFile();
                const writable = await newFileHandle.createWritable();
                await writable.write(file);
                await writable.close();
                await directoryHandle.removeEntry(fileHandle.name);
            }
            movedCount++;
        } catch (error) {
            console.error(`Error moving file ${fileHandle.name}:`, error);
        }
    }
    return movedCount;
}
