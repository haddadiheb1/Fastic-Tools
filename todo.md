## AI Agent Task Execution Roles

### Frontend Role
- Build all UI components strictly following the existing website structure, design system, and component hierarchy.
- Reuse existing layout, styling, and navigation patterns; do not introduce new global styles or break visual consistency.
- Place new components in the correct directories and register them in the appropriate module/routers.
- Ensure accessibility and responsive behavior match current site standards.

### Backend Role
- Implement APIs and services adhering to established backend conventions, naming, and folder structure.
- Never expose AI API keys on the client side.
- Use HTTPS and CORS protection for frontend-backend communication.
### General Cross-Task Rules
- Always pull the latest main branch before starting and push feature branches with clear, conventional-commit messages.
- Document any new environment variables, endpoints, or architectural decisions in the project wiki.
- Keep pull requests small and focused; request reviews from designated code-owners.
- Never commit sensitive data or credentials.
