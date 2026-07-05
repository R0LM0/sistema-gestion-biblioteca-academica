# Entity-Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Loan : has
    Author ||--o{ Book : wrote
    Category ||--o{ Book : contains
    Book ||--o{ BookCopy : has
    BookCopy ||--o{ Loan : borrowed_in

    User {
        string id PK
        string email UK
        string passwordHash
        string name
        enum role
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Author {
        string id PK
        string name UK
        string bio
        datetime createdAt
        datetime updatedAt
    }

    Category {
        string id PK
        string name UK
        string description
        datetime createdAt
        datetime updatedAt
    }

    Book {
        string id PK
        string isbn UK
        string title
        string description
        int publishedYear
        boolean isActive
        string authorId FK
        string categoryId FK
        datetime createdAt
        datetime updatedAt
    }

    BookCopy {
        string id PK
        string code UK
        enum status
        string condition
        string bookId FK
        datetime createdAt
        datetime updatedAt
    }

    Loan {
        string id PK
        string userId FK
        string bookCopyId FK
        datetime loanDate
        datetime dueDate
        datetime returnDate
        enum status
        datetime createdAt
        datetime updatedAt
    }
```
