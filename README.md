# Présentation du projet Yoga:

Yoga App est une application full-stack permettant de gérer des sessions de yoga. Elle offre les fonctionnalités suivantes :

Authentification : Inscription / Connexion avec JWT.

Gestion des sessions : Création, modification, suppression et consultation.

Gestion des utilisateurs : Profil utilisateur, suppression de compte.

Participation : Inscription / Désinscription aux sessions.


## Technologies Utilisées:

Angular 19

Java 21

Maven 3.9.3

Docker, Docker compose et Docker Desktop sur votre environnement de travail local

MySQl  8x

Node.js 18.x ou supérieur.


## Lancer le projet:

### 1- Frontened (Angular):
 
 > Cloner le projet sur le local avec: git clone https://github.com/HassanCHKIRROU/tester-et-am-liorer-une-application-full-stack

 > Se placer dans le dossier front dans un terminal : cd front

 > Installer les dépendances: npm install

 > Lancer le frontend: ng serve

 Le frontend sera accessible sur l'url: http://localhost:4200


 ### 2- Backend (Spring Boot)

 > Se placer dans le dossier back dans un terminal : cd back 

 > Installer les dépendances: mvn clean install

 > Compiler le backend : mvn compile

 > Lancer le backend : mvn spring-boot:run

 Le backend sera accessible sur l'url: http://localhost:8080

 > Pour plus de détails consulter le README.md dans le Backend.



 ## Exécution des tests:

 ### 1- Backend (Mockito & JUnit)

 > Se placer dans le dossier back dans un terminal : cd back

 > Exécuter les tests unitaire et d'integration : mvn test

 > Générer le rapport de couverture des tests : mvn jacoco:report

 > Le rapport est accessible dans: \back\target\site\jacoco\index.html  


 ### 2- Frontend - Rapport Jest:

 > Lancer le projet.

 > Se placer dans le dossier front dans un terminal : cd front

 > Exécuter et générer le rapport de couverture : npm run test:coverage

 > Le rapport est généré dans: front/coverage/jest/lcov-report/index.html


 ### 3- Frontend - Rapport E2E:

 > Lancer le projet.

 > Se placer dans le dossier front dans un terminal : cd front

 > Exécuter et génerer le rapport de couverture : npm run e2e:coverage

 > Le rapport est généré dans : front/coverage/Icov-report/index.html









