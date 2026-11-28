export class StudentController {
    constructor(catalog, settings) {
        this.catalog = catalog;
        this.settings = settings;
    }

    search(title) {
        return this.catalog.search(title);
    }

    checkAvailability(b) {
        return b.isAvailable();
    }

    viewStudentReservations(s) {
        return s.getReservations();
    }

    reserveBook(s, b) {
        const today = new Date();
        const reservation = b.reserve(s, today);
        if (!reservation) {
            return null;
        }

        const copy = b.findAvailableCopy();
        if (copy) {
            this.holdForNext(b, copy, today);
        }
        return reservation;
    }

    cancelReservation(r) {
        const copy = r.getCopy();
        if (!r.cancel()) {
            return false;
        }

        if (copy) {
            this.holdForNext(r.getBook(), copy, new Date());
        }
        return true;
    }

    viewLoans(s) {
        return s.getLoans();
    }

    viewFines(s) {
        return s.getFines();
    }

    holdForNext(book, copy, today) {
        const next = book.nextReservation();
        if (!next) {
            return;
        }

        const holdDueDate = this.settings.calculateHoldDueDate(today);
        if (next.hold(holdDueDate, copy)) {
            book.notify(next);
        }
    }
}
