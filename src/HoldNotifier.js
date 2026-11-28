import { HoldObserver } from "./HoldObserver.js";

export class HoldNotifier extends HoldObserver {
    constructor(sender) {
        super();
        this.sender = sender;
    }

    notify(reservation) {
        const student = reservation.getStudent();
        const title = reservation.getBook().getTitle();
        const holdDueDate = reservation.getHoldDueDate();
        const message = `Your reserved copy of "${title}" is ready. Please pick it up by ${holdDueDate.toDateString()}.`;
        this.sender.sendTo(student.getEmail(), message);
    }
}
