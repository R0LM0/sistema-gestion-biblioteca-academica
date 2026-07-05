# Use Case Diagram

```mermaid
usecaseDiagram
    actor Estudiante
    actor Bibliotecario
    actor Admin

    package "Autenticación" {
        usecase "Registrarse" as UC_Register
        usecase "Iniciar sesión" as UC_Login
        usecase "Ver perfil" as UC_Profile
    }

    package "Catálogo" {
        usecase "Buscar libros" as UC_Search
        usecase "Ver detalle de libro" as UC_BookDetail
        usecase "Gestionar autores" as UC_Authors
        usecase "Gestionar categorías" as UC_Categories
        usecase "Gestionar libros" as UC_Books
        usecase "Gestionar ejemplares" as UC_Copies
    }

    package "Préstamos" {
        usecase "Crear préstamo" as UC_CreateLoan
        usecase "Registrar devolución" as UC_ReturnLoan
        usecase "Ver mis préstamos" as UC_MyLoans
    }

    package "Administración" {
        usecase "Gestionar usuarios" as UC_Users
        usecase "Ver dashboard" as UC_Dashboard
    }

    Estudiante --> UC_Register
    Estudiante --> UC_Login
    Estudiante --> UC_Profile
    Estudiante --> UC_Search
    Estudiante --> UC_BookDetail
    Estudiante --> UC_MyLoans

    Bibliotecario --> UC_Login
    Bibliotecario --> UC_Search
    Bibliotecario --> UC_BookDetail
    Bibliotecario --> UC_Authors
    Bibliotecario --> UC_Categories
    Bibliotecario --> UC_Books
    Bibliotecario --> UC_Copies
    Bibliotecario --> UC_CreateLoan
    Bibliotecario --> UC_ReturnLoan
    Bibliotecario --> UC_MyLoans
    Bibliotecario --> UC_Dashboard

    Admin --> UC_Login
    Admin --> UC_Users
    Admin --> UC_Authors
    Admin --> UC_Categories
    Admin --> UC_Books
    Admin --> UC_Copies
    Admin --> UC_CreateLoan
    Admin --> UC_ReturnLoan
    Admin --> UC_MyLoans
    Admin --> UC_Dashboard
```
