# ABTalks — 60-Day Student Challenge

A mobile-first redesign concept for ABTalks, a 60-day coding challenge where students build consistently and maintain visible proof of their work through GitHub commits and LinkedIn posts.

## 🌐 Live Demo

🔗 [Explore ABTalks Student Challenge](https://vicodathon-eta.vercel.app/)

## 🎥 Project Demonstration

🔗 [Watch VicoDathon Demo](https://drive.google.com/file/d/1_L9fccdp3_31pNbNCWJv83GwUNZuVXsm/view?usp=sharing)

## Problem

Students often struggle to maintain consistency and demonstrate their learning to recruiters.

ABTalks addresses this through a daily build-and-proof workflow:

**Build → Commit → Share → Track Progress**

This redesign focuses on making that experience clearer, more motivating and easier to use on mobile devices.

## Core Screens

### 1. Landing Page

Route:

`/`

Introduces ABTalks to new students and explains:

- The 60-day challenge
- How the challenge works
- Why proof of work matters
- Benefits of participating
- Student/community experience
- Call to action

### 2. Student Dashboard

Route:

`/dashboard`

Provides an overview of the student's challenge progress.

Includes:

- Current streak
- Today's task
- Challenge progress
- Overall completion
- Student standing
- Achievements
- Recent activity

The dashboard also demonstrates different student states:

- On-track student
- Missed a day
- Brand-new student

### 3. Challenge Day

Route:

`/day/12`

Provides the complete experience for a single challenge day.

The page includes:

- Day 12 task
- Task description
- Requirements checklist
- GitHub proof submission
- LinkedIn proof submission
- Proof Score
- Task completion
- Progress context

## Thoughtful Feature — Proof Score

The redesign introduces a **Proof Score** to make the concept of proof-of-work more visible.

The score considers:

- Task requirements completed
- GitHub proof
- LinkedIn proof

The purpose is to encourage students to complete the work and provide verifiable evidence instead of simply marking a task as finished.

## Edge Cases

The dashboard demonstrates how the product can handle:

- A student who has not started yet
- A student who missed a challenge day
- A student who is currently on track

This makes the interface more realistic without requiring authentication or real user accounts.

## Design

The redesign uses a clean student-productivity visual style:

- Warm off-white background
- Dark navy typography
- Blue primary accent
- Light blue highlights
- White cards
- Subtle borders and shadows
- Selective blue gradients

The interface is designed mobile-first with a focus on the 390px viewport specified by the hackathon.

## Technology

The project uses:

- HTML
- CSS
- Vanilla JavaScript
- Mock data

No production database or authentication is required.

## Routes

```text
/
/dashboard
/day/12
