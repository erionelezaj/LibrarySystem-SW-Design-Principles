export class LibraryRenderer {
    constructor(studentController, circulationController, collectionController, students, settings) {
        this.studentController = studentController;
        this.circulationController = circulationController;
        this.collectionController = collectionController;
        this.students = students;
        this.settings = settings;
    }

    el(id) {
        return document.getElementById(id);
    }

    showScreen(id, buttonId) {
        this.el("studentScreen").style.display = "none";
        this.el("deskScreen").style.display = "none";
        this.el("librarianScreen").style.display = "none";
        this.el(id).style.display = "block";

        this.el("btnStudent").className = "";
        this.el("btnDesk").className = "";
        this.el("btnLibrarian").className = "";
        this.el(buttonId).className = "active";
        this.showMessage("");
    }

    showMessage(text) {
        this.el("message").textContent = text;
    }

    fillStudentSelect(selectId) {
        const select = this.el(selectId);

        for (let i = 0; i < this.students.length; i++) {
            const student = this.students[i];
            const option = document.createElement("option");
            option.value = i;
            option.textContent = student.fullName;
            select.appendChild(option);
        }
    }

    getStudent(selectId) {
        return this.students[Number(this.el(selectId).value)];
    }

    clearList(listId) {
        const list = this.el(listId);
        list.innerHTML = "";
        return list;
    }

    addItem(list, text) {
        const li = document.createElement("li");
        li.textContent = text;
        list.appendChild(li);
        return li;
    }

    addButton(li, text, onClick) {
        const button = document.createElement("button");
        button.textContent = text;
        button.addEventListener("click", onClick);
        li.appendChild(button);
    }

    formatMoney(amount) {
        return amount.toFixed(2) + " EUR";
    }

    fineText(fine) {
        const amount = this.formatMoney(fine.getAmount());

        if (fine.isPaid()) {
            return amount + " (paid)";
        }

        if (fine.isWaived()) {
            return amount + " (waived)";
        }

        return amount + " (unpaid)";
    }

    start() {
        this.fillStudentSelect("studentSelect");
        this.fillStudentSelect("deskStudentSelect");

        this.el("loanPeriod").value = this.settings.loanPeriod;
        this.el("holdPeriod").value = this.settings.holdPeriod;
        this.el("fineRate").value = this.settings.fineRate;

        this.el("btnStudent").addEventListener("click", () => {
            this.showScreen("studentScreen", "btnStudent");
            this.refreshStudent();
        });

        this.el("btnDesk").addEventListener("click", () => {
            this.showScreen("deskScreen", "btnDesk");
        });

        this.el("btnLibrarian").addEventListener("click", () => {
            this.showScreen("librarianScreen", "btnLibrarian");
        });

        this.el("studentSelect").addEventListener("change", () => {
            this.refreshStudent();
        });

        this.el("searchBtn").addEventListener("click", () => {
            const books = this.studentController.search(this.el("searchInput").value);
            const list = this.clearList("searchResults");
            const renderer = this;

            if (books.length === 0) {
                this.addItem(list, "None");
            }

            for (const book of books) {
                const available = this.studentController.checkAvailability(book);
                const status = available ? "Available" : "All copies out";
                const li = this.addItem(
                    list,
                    `${book.title} by ${book.author} (ISBN ${book.isbn}) - ${status}`
                );

                this.addButton(li, "Reserve", function () {
                    const student = renderer.getStudent("studentSelect");
                    const reservation = renderer.studentController.reserveBook(student, book);

                    if (!reservation) {
                        renderer.showMessage("Could not reserve " + book.title);
                    } else if (reservation.getStatus() === "on hold") {
                        const due = reservation.getHoldDueDate();
                        renderer.showMessage("On hold for you until " + due.toDateString());
                    } else {
                        renderer.showMessage("You are in the waiting line for " + book.title);
                    }

                    renderer.refreshStudent();
                });
            }
        });

        this.el("lendBtn").addEventListener("click", () => {
            const barcode = this.el("lendBarcode").value;
            const student = this.getStudent("deskStudentSelect");
            const loan = this.circulationController.lendCopy(barcode, student);

            if (loan) {
                this.showMessage("Lent. Due " + loan.dueDate.toDateString());
            } else {
                this.showMessage("Cannot lend this copy");
            }
        });

        this.el("returnBtn").addEventListener("click", () => {
            const barcode = this.el("returnBarcode").value;
            const fine = this.circulationController.returnCopy(barcode);

            if (fine) {
                this.showMessage("Returned late. Fine: " + this.formatMoney(fine.getAmount()));
            } else {
                this.showMessage("Return processed (no fine)");
            }
        });

        this.el("deskFinesBtn").addEventListener("click", () => {
            this.refreshDeskFines();
        });

        this.el("resBtn").addEventListener("click", () => {
            const list = this.clearList("bookReservations");
            const isbn = this.el("resIsbn").value;
            const reservations = this.circulationController.viewBookReservations(isbn);

            if (reservations === null) {
                this.showMessage("Book not found");
                return;
            }

            if (reservations.length === 0) {
                this.addItem(list, "None");
            }

            for (const reservation of reservations) {
                this.addItem(
                    list,
                    `${reservation.getStudent().fullName} - ${reservation.getStatus()}`
                );
            }
        });

        this.el("addBookBtn").addEventListener("click", () => {
            const title = this.el("addTitle").value;
            const isbn = this.el("addIsbn").value;
            const author = this.el("addAuthor").value;
            const book = this.collectionController.addBook(title, isbn, author);

            this.showMessage(book ? "Book added" : "ISBN already exists");
        });

        this.el("editBookBtn").addEventListener("click", () => {
            const isbn = this.el("editIsbn").value;
            const title = this.el("editTitle").value;
            const author = this.el("editAuthor").value;
            const ok = this.collectionController.editBook(isbn, title, author);

            this.showMessage(ok ? "Book updated" : "Book not found");
        });

        this.el("removeBookBtn").addEventListener("click", () => {
            const isbn = this.el("removeIsbn").value;
            const ok = this.collectionController.removeBook(isbn);

            this.showMessage(
                ok ? "Book removed" : "Cannot remove: not found, copies out, or students waiting"
            );
        });

        this.el("addCopyBtn").addEventListener("click", () => {
            const isbn = this.el("copyIsbn").value;
            const barcode = this.el("copyBarcode").value;
            const copy = this.collectionController.addCopy(isbn, barcode);

            this.showMessage(copy ? "Copy added" : "Book not found or barcode already used");
        });

        this.el("damagedBtn").addEventListener("click", () => {
            const barcode = this.el("damagedBarcode").value;
            const ok = this.collectionController.markDamagedCopy(barcode);

            this.showMessage(ok ? "Copy marked damaged" : "Copy not found or currently on loan");
        });

        this.el("viewCopiesBtn").addEventListener("click", () => {
            const list = this.clearList("copyList");
            const isbn = this.el("viewIsbn").value;
            const copies = this.collectionController.viewCopies(isbn);

            if (copies === null) {
                this.showMessage("Book not found");
                return;
            }

            if (copies.length === 0) {
                this.addItem(list, "None");
            }

            for (const copy of copies) {
                this.addItem(list, `${copy.barcode} - ${copy.getStatus()}`);
            }
        });

        this.el("saveSettingsBtn").addEventListener("click", () => {
            const loanPeriod = Number(this.el("loanPeriod").value);
            const holdPeriod = Number(this.el("holdPeriod").value);
            const fineRate = Number(this.el("fineRate").value);

            this.collectionController.changeSettings(loanPeriod, holdPeriod, fineRate);
            this.showMessage("Settings saved");
        });

        this.showScreen("studentScreen", "btnStudent");
        this.refreshStudent();
    }

    refreshStudent() {
        const student = this.getStudent("studentSelect");
        const reservations = this.studentController.viewStudentReservations(student);
        const reservationList = this.clearList("myReservations");
        const renderer = this;

        if (reservations.length === 0) {
            this.addItem(reservationList, "None");
        }

        for (const reservation of reservations) {
            const status = reservation.getStatus();
            let text = `${reservation.getBook().getTitle()} - ${status}`;

            if (status === "on hold") {
                text += " until " + reservation.getHoldDueDate().toDateString();
            }

            const li = this.addItem(reservationList, text);

            if (reservation.isActive()) {
                this.addButton(li, "Cancel", function () {
                    renderer.studentController.cancelReservation(reservation);
                    renderer.showMessage("Reservation cancelled");
                    renderer.refreshStudent();
                });
            }
        }

        const loans = this.studentController.viewLoans(student);
        const loanList = this.clearList("myLoans");

        if (loans.length === 0) {
            this.addItem(loanList, "None");
        }

        for (const loan of loans) {
            const status = loan.returnedDate ? "returned" : "on loan";
            this.addItem(loanList, `Due ${loan.dueDate.toDateString()} - ${status}`);
        }

        const fines = this.studentController.viewFines(student);
        const fineList = this.clearList("myFines");

        if (fines.length === 0) {
            this.addItem(fineList, "None");
        }

        for (const fine of fines) {
            this.addItem(fineList, this.fineText(fine));
        }
    }

    refreshDeskFines() {
        const student = this.getStudent("deskStudentSelect");
        const fines = this.circulationController.viewFines(student);
        const list = this.clearList("deskFines");
        const renderer = this;

        if (fines.length === 0) {
            this.addItem(list, "None");
        }

        for (const fine of fines) {
            const li = this.addItem(list, this.fineText(fine));

            if (!fine.isSettled()) {
                this.addButton(li, "Pay", function () {
                    renderer.circulationController.payFine(fine);
                    renderer.showMessage("Fine paid");
                    renderer.refreshDeskFines();
                });

                this.addButton(li, "Waive", function () {
                    renderer.circulationController.waiveFine(fine);
                    renderer.showMessage("Fine waived");
                    renderer.refreshDeskFines();
                });
            }
        }
    }
}
