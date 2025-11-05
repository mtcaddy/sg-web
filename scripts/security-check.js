#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('=== Security Dependency Check ===\n');

const services = ['backend', 'frontend'];
let hasVulnerabilities = false;

services.forEach(service => {
  console.log(`\n📦 Checking ${service}...`);

  const servicePath = path.join(__dirname, '..', service);
  const packageJsonPath = path.join(servicePath, 'package.json');

  if (!fs.existsSync(packageJsonPath)) {
    console.log(`⚠️  No package.json found for ${service}`);
    return;
  }

  try {
    // Run npm audit
    const auditResult = execSync('npm audit --json', {
      cwd: servicePath,
      encoding: 'utf8',
    });

    const audit = JSON.parse(auditResult);

    if (audit.metadata) {
      const { vulnerabilities } = audit.metadata;
      const total = vulnerabilities.total || 0;

      console.log(`\n${service} vulnerabilities:`);
      console.log(`  Critical: ${vulnerabilities.critical || 0}`);
      console.log(`  High:     ${vulnerabilities.high || 0}`);
      console.log(`  Moderate: ${vulnerabilities.moderate || 0}`);
      console.log(`  Low:      ${vulnerabilities.low || 0}`);
      console.log(`  Total:    ${total}`);

      if (vulnerabilities.critical > 0 || vulnerabilities.high > 0) {
        hasVulnerabilities = true;
        console.log(`\n❌ ${service} has critical or high vulnerabilities!`);
      } else if (total > 0) {
        console.log(`\n⚠️  ${service} has moderate or low vulnerabilities`);
      } else {
        console.log(`\n✅ ${service} has no known vulnerabilities`);
      }
    }
  } catch (error) {
    // npm audit returns non-zero exit code when vulnerabilities found
    if (error.stdout) {
      try {
        const audit = JSON.parse(error.stdout);
        if (audit.metadata) {
          const { vulnerabilities } = audit.metadata;

          console.log(`\n${service} vulnerabilities:`);
          console.log(`  Critical: ${vulnerabilities.critical || 0}`);
          console.log(`  High:     ${vulnerabilities.high || 0}`);
          console.log(`  Moderate: ${vulnerabilities.moderate || 0}`);
          console.log(`  Low:      ${vulnerabilities.low || 0}`);
          console.log(`  Total:    ${vulnerabilities.total || 0}`);

          if (vulnerabilities.critical > 0 || vulnerabilities.high > 0) {
            hasVulnerabilities = true;
            console.log(`\n❌ ${service} has critical or high vulnerabilities!`);
          }
        }
      } catch (parseError) {
        console.error(`Error parsing audit results for ${service}:`, parseError.message);
      }
    } else {
      console.error(`Error running audit for ${service}:`, error.message);
    }
  }
});

console.log('\n=== Security Check Complete ===\n');

if (hasVulnerabilities) {
  console.log('❌ Security check failed! Run "npm run audit:fix" to attempt automatic fixes.\n');
  process.exit(1);
} else {
  console.log('✅ Security check passed!\n');
  process.exit(0);
}
