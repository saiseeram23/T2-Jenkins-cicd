pipeline {
    agent any

    environment {
        IMAGE_NAME = 'jenkins-cicd-app'
        CONTAINER_NAME = 'jenkins-cicd-container'
        TEST_CONTAINER = 'jenkins-test-container'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building Docker image'
                sh '''
                    docker build -t $IMAGE_NAME:$BUILD_NUMBER .
                '''
            }
        }

        stage('Test') {
            steps {
                echo 'Testing application'

                sh '''
                    docker rm -f $TEST_CONTAINER 2>/dev/null || true

                    docker run -d \
                    --name $TEST_CONTAINER \
                    -p 3001:3000 \
                    $IMAGE_NAME:$BUILD_NUMBER

                    sleep 5

                    curl -f http://localhost:3001

                    docker rm -f $TEST_CONTAINER
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_PASS" | docker login \
                        -u "$DOCKER_USER" --password-stdin

                        docker tag $IMAGE_NAME:$BUILD_NUMBER \
                        $DOCKER_USER/$IMAGE_NAME:$BUILD_NUMBER

                        docker tag $IMAGE_NAME:$BUILD_NUMBER \
                        $DOCKER_USER/$IMAGE_NAME:latest

                        docker push $DOCKER_USER/$IMAGE_NAME:$BUILD_NUMBER

                        docker push $DOCKER_USER/$IMAGE_NAME:latest

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying application on EC2'

                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-credentials',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_PASS'
                    )
                ]) {
                    sh '''
                        docker rm -f $CONTAINER_NAME 2>/dev/null || true

                        docker run -d \
                        --name $CONTAINER_NAME \
                        --restart unless-stopped \
                        -p 3000:3000 \
                        $DOCKER_USER/$IMAGE_NAME:latest

                        sleep 5

                        curl -f http://localhost:3000
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline completed successfully!'
            echo 'Application deployed successfully on EC2.'
        }

        failure {
            echo 'CI/CD Pipeline failed. Check the Jenkins console output.'
        }
    }
}