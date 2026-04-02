# Copilot Instructions for Resqon

## Project Overview

Resqon is a full-stack application with the following high-level architecture:

- **Backend** (`backend/`): Server-side logic, APIs, and data handling.
- **Frontend** (`frontend/`): Client-side user interface and interactions.

## Architecture Insights

- Service boundaries: Backend and frontend are separated to allow independent scaling and development.
- Data flows: Communication between backend and frontend likely via RESTful APIs or similar (to be implemented).
- Structural decisions: Directory separation promotes modularity and ease of deployment.

## Developer Workflows

- **Setup**: No specific setup commands yet; follow standard practices for chosen technologies.
- **Build/Run**: Commands will depend on the frameworks selected (e.g., npm for Node.js, pip for Python).
- **Testing**: Implement tests as code is added; no established patterns yet.
- **Debugging**: Use standard debugging tools for the languages used.

## Conventions and Patterns

- No project-specific conventions established yet. As code is added, document unique patterns here.
- File organization: Keep backend code in `backend/`, frontend in `frontend/`.

## Integration Points

- External dependencies: None yet.
- Cross-component communication: To be defined as components are built.

## Key Files

- `README.md`: Update with project details, setup instructions, and usage.

This document will be updated as the codebase grows.