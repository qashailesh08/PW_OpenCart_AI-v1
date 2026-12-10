// // Jenkinsfile.windows
// // Declarative Jenkins pipeline for Windows build agents


// /*
// Pipeline Stages:
// 1. Checkout: Checks out the source code from the repository.
// 2. Install Dependencies: Installs project dependencies using npm ci.
// 3. Install Playwright Browsers & Dependencies: Installs Playwright browsers and copies the .env.example file to .env if it doesn't exist.
// 4. Run Playwright Tests: Executes the selected Playwright test suite with the specified browser and mode (headless or headed).
// 5. Post Actions: Archives test reports, publishes JUnit and Allure reports, and cleans up allure-results on success.
// 6. Email Notification: Sends an email notification with the build status and links to the reports.
// 7. Parameters: Allows users to select the test suite, browser, and mode for the test execution.

// */

// pipeline {
//   agent any
//   tools {
//     git 'Default'
//   }
//   options { timestamps() }
//   parameters {
//     choice(
//       name: 'TEST_SUITE',
//       choices: ['test:e2e', 'test:master', 'test:sanity', 'test:regression', 'test:api', 'test:web', 'test:datadriven'],
//       description: 'Select the test suite to run'
//     )
//     choice(
//       name: 'BROWSER',
//       choices: ['chromium', 'firefox', 'webkit'],
//       description: 'Select the browser for tests'
//     )
//     choice(
//       name: 'MODE',
//       choices: ['headless', 'headed'],
//       description: 'Run tests in headless or headed mode'
//     )
//   }
//   environment {
//     NODE_ENV = 'test'
//     CI = '1'
//   }
  
//   stages {
//     stage('🔄 Checkout') {
//       steps {
//         checkout scm
//       }
//     }
//     stage('📦 Install Dependencies') {
//       steps {
//         //  powershell 'npm ci'
//         bat 'npm ci'
//       }
//     }
//     stage('🤖 Install Playwright Browsers & Dependencies') {
//       steps {
//         // powershell 'npx playwright install --with-deps'
//         // powershell 'Copy-Item .env.example .env -ErrorAction SilentlyContinue'
//         bat 'npx playwright install'
//         bat 'if not exist .env if exist .env.example copy .env.example .env'
//       }
//     }
    
//     stage('▶️ Run Playwright Tests') {
//       steps {
//         script {
//           def suite = params.TEST_SUITE
//           def browserFlag = "--project=${params.BROWSER}"
//           def modeFlag = params.MODE == 'headed' ? '--headed' : ''
//           // powershell "npm run ${suite} -- ${browserFlag} ${modeFlag}"
//           bat "npm run ${suite} -- ${browserFlag} ${modeFlag}"
//         }
//       }
//     }
//   }
//   post {
//     always {
//       archiveArtifacts artifacts: 'reports/**,custom-report/**,allure-results/**', allowEmptyArchive: true
//       junit testResults: 'reports/results.xml', allowEmptyResults: true
//       allure includeProperties: false, results: [[path: 'allure-results']]
//       publishHTML([
//         allowMissing: true,
//         alwaysLinkToLastBuild: true,
//         keepAll: true,
//         reportDir: 'reports',
//         reportFiles: 'index.html',
//         reportName: 'Playwright HTML Report'
//       ])
//       publishHTML([
//         allowMissing: true,
//         alwaysLinkToLastBuild: true,
//         keepAll: true,
//         reportDir: 'custom-report',
//         reportFiles: '*.html',
//         reportName: 'Custom Test Report'
//       ])
//       emailext(
//         subject: "Jenkins Build: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",
//         body: """
//             <h2>Playwright Test Execution Report</h2>
//             <p><b>Job:</b> ${env.JOB_NAME}</p>
//             <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
//             <p><b>Status:</b> ${currentBuild.currentResult}</p>
//             <p><b>Test Suite:</b> ${params.TEST_SUITE}</p>
//             <p><b>Browser:</b> ${params.BROWSER}</p>
//             <p>
//               <a href="${env.BUILD_URL}">Open Jenkins Build</a> |
//               <a href="${env.BUILD_URL}Playwright_20HTML_20Report">Open Playwright HTML Report</a> |
//               <a href="${env.BUILD_URL}Custom_20Test_20Report">Open Custom Report</a>
//             </p>
//         """,
//         to: "shailesh.patel933582@gmail.com", //Replace with the recipient's email address
//         from: "shailesh.patel933582@gmail.com", //Replace with the sender's email address
//         replyTo: "shailesh.patel933582@gmail.com",  //Replace with the recipient's email address
//         mimeType: "text/html" //Defines the format of the email body. text/html allows HTML formatting (tables, colors, bold text, links, etc.).
//       )
//     }
//     success {
//       script {
//         // powershell 'Remove-Item -Recurse -Force allure-results'
//         bat 'if exist allure-results rmdir /s /q allure-results'
//       }
//     }
//   }
// }


pipeline {
    agent any

    tools {
        git 'Default'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    parameters {
        choice(
            name: 'TEST_SUITE',
            choices: [
                'test:e2e',
                'test:master',
                'test:sanity',
                'test:regression',
                'test:api',
                'test:web',
                'test:datadriven'
            ],
            description: 'Select Playwright test suite'
        )

        choice(
            name: 'BROWSER',
            choices: ['chromium', 'firefox', 'webkit'],
            description: 'Select browser'
        )

        choice(
            name: 'MODE',
            choices: ['headless', 'headed'],
            description: 'Execution mode'
        )
    }

    environment {
        NODE_ENV = 'test'
        CI = '1'
        TEST_ENV = 'QA'
        TEST_AUTHOR = 'ShaileshPatel'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Install Playwright Browsers & Environment') {
            steps {
                bat '''
                    npx playwright install

                    if not exist .env (
                        if exist .env.example (
                            copy .env.example .env
                        ) else (
                            echo ERROR: .env.example not found
                            exit /b 1
                        )
                    )
                '''
            }
        }

        stage('Validate Environment') {
            steps {
                bat '''
                    node -e "require('dotenv').config(); const keys=['SAUCEDEMO_BASE_URL','SAUCEDEMO_USERNAME','SAUCEDEMO_PASSWORD','SAUCEDEMO_HELLO']; const missing=keys.filter(k=>!process.env[k] || !process.env[k].trim()); if(missing.length){console.error('Missing environment variables:',missing.join(', ')); process.exit(1)} console.log('Environment validation successful');"
                '''
            }
        }

        stage('Run Playwright Tests') {
            steps {
                script {
                    def suite = params.TEST_SUITE
                    def browserFlag = "--project=${params.BROWSER}"
                    def modeFlag = params.MODE == 'headed' ? '--headed' : ''

                    bat "npm run ${suite} -- ${browserFlag} ${modeFlag}"
                }
            }
        }
    }

    post {

        always {

            archiveArtifacts(
                artifacts: 'reports/**,custom-report/**,allure-results/**,test-results/**',
                allowEmptyArchive: true
            )

            junit(
                testResults: 'reports/results.xml',
                allowEmptyResults: true
            )

            allure(
                includeProperties: false,
                results: [[path: 'allure-results']]
            )

            publishHTML([
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'reports',
                reportFiles: 'index.html',
                reportName: 'Playwright HTML Report'
            ])

            publishHTML([
                allowMissing: true,
                alwaysLinkToLastBuild: true,
                keepAll: true,
                reportDir: 'custom-report',
                reportFiles: '*.html',
                reportName: 'Custom Test Report'
            ])

            emailext(
                subject: "Jenkins Build: ${env.JOB_NAME} #${env.BUILD_NUMBER} - ${currentBuild.currentResult}",

                body: """
                    <h2>Playwright Automation Report</h2>
                    <p><b>Job:</b> ${env.JOB_NAME}</p>
                    <p><b>Build:</b> #${env.BUILD_NUMBER}</p>
                    <p><b>Status:</b> ${currentBuild.currentResult}</p>
                    <p><b>Suite:</b> ${params.TEST_SUITE}</p>
                    <p><b>Browser:</b> ${params.BROWSER}</p>
                    <p><b>Environment:</b> ${env.TEST_ENV}</p>
                    <p><b>Author:</b> ${env.TEST_AUTHOR}</p>

                    <a href="${env.BUILD_URL}">Jenkins Build</a><br>
                    <a href="${env.BUILD_URL}Playwright_20HTML_20Report">
                    Playwright HTML Report</a><br>
                    <a href="${env.BUILD_URL}Custom_20Test_20Report">
                    Custom Test Report</a>
                """,

                to: 'shailesh.patel933582@gmail.com',
                from: 'shailesh.patel933582@gmail.com',
                replyTo: 'shailesh.patel933582@gmail.com',
                mimeType: 'text/html'
            )
        }

        success {
            echo 'Playwright pipeline completed successfully!'
        }

        failure {
            echo 'Playwright pipeline execution failed. Check test logs and reports.'
        }

        cleanup {
            echo 'Pipeline execution completed.'
        }
    }
}

