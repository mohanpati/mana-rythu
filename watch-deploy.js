const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

console.log('====================================================');
console.log('🌾 Mana Rythu — Automatic Netlify Live Sync Watcher');
console.log('====================================================');
console.log('👀 Watching project files for any changes...');
console.log('⚡ Edit and save ANY file, and it will deploy directly to Netlify!');
console.log('====================================================\n');

let deployTimeout = null;
let isDeploying = false;

function triggerDeploy(changedFile) {
  if (isDeploying) return;
  clearTimeout(deployTimeout);

  deployTimeout = setTimeout(() => {
    isDeploying = true;
    console.log(`\n📝 Change detected in: ${changedFile}`);
    console.log('🚀 Deploying directly to Netlify in the background...');

    const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
    const child = spawn(npxCmd, ['--yes', 'netlify-cli', 'deploy', '--prod', '--dir', '.', '--site', 'beautiful-cucurucho-6efc01'], {
      stdio: 'inherit',
      shell: true,
      cwd: __dirname
    });

    child.on('close', (code) => {
      isDeploying = false;
      if (code === 0) {
        console.log('\n✅ Successfully deployed to Netlify! Your phone has the latest version.\n');
      } else {
        console.log(`\n⚠️ Deployment exited with code ${code}. Check message above.\n`);
      }
      console.log('👀 Still watching for new file edits...\n');
    });

    child.on('error', (err) => {
      isDeploying = false;
      console.error('❌ Failed to run deploy command:', err.message);
    });
  }, 2000); // Wait 2s after last keystroke/save
}

// Watch key files and directories
const watchTargets = ['index.html', 'manifest.json', 'sw.js', 'server.js', 'css', 'js', 'images'];

watchTargets.forEach((target) => {
  const fullPath = path.join(__dirname, target);
  if (fs.existsSync(fullPath)) {
    try {
      fs.watch(fullPath, { recursive: true }, (eventType, filename) => {
        if (!filename) return;
        // Ignore git, temp, and hidden files
        if (filename.includes('.git') || filename.includes('node_modules') || filename.startsWith('.')) return;
        triggerDeploy(`${target}/${filename}`);
      });
    } catch (e) {
      console.log(`Warning: Could not watch ${target}:`, e.message);
    }
  }
});

