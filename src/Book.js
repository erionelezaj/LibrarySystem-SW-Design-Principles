import { Reservation } from "./Reservation.js";
import { Copy } from "./Copy.js";

export class Book {
    constructor(title, isbn, author) {
        this.title = title;
        this.isbn = isbn;
        this.author = author;
        this.withdrawn = false;
        this.copies = [];
        this.reservations = [];
        this.observers = [];
    }

    reserve(s, today) {
        if (this.withdrawn) {
            return null;
        }

        const existing = this.reservations.find(r =>
            r.getStudent() === s && r.isActive()
        );
        if (existing) {
            return null;
        }

        const reservation = new Reservation(s, this, today);
        this.reservations.push(reservation);
        s.addReservation(reservation);
        return reservation;
    }

    nextReservation() {
        const next = this.reservations.find(r => r.isWaiting());

        if (!next) {
            return null;
        }

        return next;
    }

    getReservations() {
        return this.reservations;
    }

    subscribe(observer) {
        this.observers.push(observer);
    }

    notify(reservation) {
        for (const observer of this.observers) {
            observer.notify(reservation);
        }
    }

    getCopies() {
        return this.copies;
    }

    isAvailable() {
        return this.findAvailableCopy() !== null;
    }

    findAvailableCopy() {
        const copy = this.copies.find(c => c.isAvailable());

        if (!copy) {
            return null;
        }

        return copy;
    }

    getTitle() {
        return this.title;
    }

    addCopy(barcode) {
        if (this.withdrawn) {
            return null;
        }

        const existing = this.copies.find(c => c.barcode === barcode);
        if (existing) {
            return null;
        }

        const copy = new Copy(barcode, this);
        this.copies.push(copy);
        return copy;
    }

    edit(title, author) {
        this.title = title;
        this.author = author;
    }

    canBeWithdrawn() {
        for (const copy of this.copies) {
            if (copy.isInUse()) {
                return false;
            }
        }

        const waiting = this.reservations.find(r => r.isWaiting());
        if (waiting) {
            return false;
        }

        return true;
    }

    withdraw() {
        if (!this.canBeWithdrawn()) {
            return false;
        }

        this.withdrawn = true;
        return true;
    }
}
