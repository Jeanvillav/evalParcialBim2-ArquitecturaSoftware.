# Architecture Documentation - SGV-APS

## 🏗 High-Level Architecture
The system follows a strict **3-Layer Client-Server Architecture** deployed on a single Node.js instance.

### Layer Diagram (Mermaid)
```mermaid
graph LR
    subgraph "Client"
        Browser[Browser (HTML/CSS/JS)]
    end
    
    subgraph "Server (Single Node)"
        subgraph "Layer 1: Presentation"
            API[API Routes / Controllers]
        end
        
        subgraph "Layer 2: Business Logic"
            Services[Services (SGV Rules)]
        end
        
        subgraph "Layer 3: Data Access"
            Repos[Repositories (Data Access)]
        end
        
        DB[(SQLite Database)]
    end

    Browser -- "HTTP (JSON)" --> API
    API -- "Method Call" --> Services
    Services -- "Method Call" --> Repos
    Repos -- "SQL" --> DB
```

## 📐 Layer Definitions

1.  **Client (`src/public`)**: 
    -   **Responsibility**: UI rendering interaction.
    -   **Constraint**: No SQL, No Direct DB Access. Only communicates with Presentation via HTTP `fetch`.
    
2.  **Presentation (`src/presentation`)**:
    -   **Responsibility**: Handle HTTP requests, Route definitions, Input validation (Shape/Type).
    -   **Constraint**: NO Business Logic, NO SQL. Can only import `business`.

3.  **Business Logic (`src/business`)**:
    -   **Responsibility**: Core application rules (Stock validation, Total calculation, State transitions).
    -   **Constraint**: NO HTTP handling, NO SQL. Can only import `data`.

4.  **Data Access (`src/data`)**:
    -   **Responsibility**: Database interactions (CRUD).
    -   **Constraint**: NO Business Logic. Can only interact with Database.

## 🚫 Strict Dependency Rules (For DeepWiki)

-   `src/presentation` **CAN** import `src/business`
-   `src/business` **CAN** import `src/data`
-   `src/data` **CANNOT** import any other layer
-   `src/presentation` **CANNOT** import `src/data` (Strict Skipping Prevention)
-   `src/business` **CANNOT** import `src/presentation`

## 📁 Directory Structure Mapping

| Layer | Directory | Contents |
| :--- | :--- | :--- |
| **Presentation** | `src/presentation/` | `controllers/`, `routes/` |
| **Business** | `src/business/` | `*Service.js` |
| **Data** | `src/data/` | `*Repository.js` |
| **Config** | `src/config/` | `db.js` (Infrastructure) |
