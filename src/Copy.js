import { Loan } from "./Loan.js";

export class Copy {
    constructor(barcode, book) {
        this.barcode = barcode;
        this.damaged = false;
        this.book = book;
        this.loans = [];
    }

    isAvailable() {
        return !this.damaged && !this.isInUse();
    }

    lendTo(s, dueDate) {
        if (!this.canLendTo(s)) {
            return null;
        }

        const loan = new Loan(s, dueDate);
        const reservation = this.activeHold();

        if (reservation) {
            reservation.complete();
        }

        this.loans.push(loan);
        s.addLoan(loan);

        return loan;
    }

    currentLoan() {
        const loan = this.loans.find(l => l.returnedDate === null);

        if (!loan) {
            return null;
        }

        return loan;
    }

    markDamaged() {
        if (this.currentLoan()) {
            return false;
        }

        this.damaged = true;
        return true;
    }

    canLendTo(s) {
        if (!s || this.damaged || this.currentLoan()) {
            return false;
        }

        const reservation = this.activeHold();
        return !reservation || reservation.getStudent() === s;
    }

    isInUse() {
        return this.currentLoan() !== null || this.activeHold() !== null;
    }

    getBook() {
        return this.book;
    }

    getStatus() {
        if (this.damaged) {
            return "Damaged";
        }

        if (this.currentLoan()) {
            return "On loan";
        }

        if (this.activeHold()) {
            return "On hold";
        }

        return "Available";
    }

    activeHold() {
        const reservation = this.book.getReservations().find(r => r.getCopy() === this);

        if (!reservation) {
            return null;
        }

        return reservation;
    }
}
