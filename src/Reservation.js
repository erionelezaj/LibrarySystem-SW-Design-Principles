const WAITING = "waiting";
const ON_HOLD = "on hold";
const COMPLETED = "completed";
const EXPIRED = "expired";
const CANCELLED = "cancelled";

export class Reservation {
    constructor(student, book, reservedOn) {
        this.student = student;
        this.book = book;
        this.reservedOn = reservedOn;
        this.status = WAITING;
        this.copy = null;
        this.holdDueDate = null;
    }

    hold(holdDueDate, c) {
        if (this.status !== WAITING) {
            return false;
        }

        this.holdDueDate = holdDueDate;
        this.copy = c;
        this.status = ON_HOLD;
        return true;
    }

    expire(today) {
        if (this.status !== ON_HOLD) {
            return false;
        }

        this.status = EXPIRED;
        this.copy = null;
        return true;
    }

    cancel() {
        if (this.status !== WAITING && this.status !== ON_HOLD) {
            return false;
        }

        this.status = CANCELLED;
        this.copy = null;
        return true;
    }

    complete() {
        if (this.status !== ON_HOLD) {
            return false;
        }

        this.status = COMPLETED;
        this.copy = null;
        return true;
    }

    isWaiting() {
        return this.status === WAITING;
    }

    isActive() {
        return this.status === WAITING || this.status === ON_HOLD;
    }

    getStudent() {
        return this.student;
    }

    getBook() {
        return this.book;
    }

    getCopy() {
        return this.copy;
    }

    getStatus() {
        return this.status;
    }

    getHoldDueDate() {
        return this.holdDueDate;
    }
}
