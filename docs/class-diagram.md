# Class Diagram

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String passwordHash
        +String name
        +Role role
        +Boolean isActive
        +Date createdAt
        +Date updatedAt
    }

    class Author {
        +String id
        +String name
        +String bio
    }

    class Category {
        +String id
        +String name
        +String description
    }

    class Book {
        +String id
        +String isbn
        +String title
        +String description
        +Int publishedYear
        +Boolean isActive
    }

    class BookCopy {
        +String id
        +String code
        +BookCopyStatus status
        +String condition
    }

    class Loan {
        +String id
        +Date loanDate
        +Date dueDate
        +Date returnDate
        +LoanStatus status
    }

    User "1" --> "*" Loan : has
    Author "1" --> "*" Book : wrote
    Category "1" --> "*" Book : contains
    Book "1" --> "*" BookCopy : owns
    BookCopy "1" --> "*" Loan : borrowed_in
```
