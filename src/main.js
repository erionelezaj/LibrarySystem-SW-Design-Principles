import {LibrarySettings} from "./LibrarySettings.js";
import {EmailAdapter} from "./EmailAdapter.js";
import {EmailService} from "./EmailService.js";
import {Student} from "./Student.js";
import {ReminderScheduler} from "./ReminderScheduler.js";
import {CirculationController} from "./CirculationController.js";
import {Catalog} from "./Catalog.js";
import {HoldNotifier} from "./HoldNotifier.js";
import {StudentController} from "./StudentController.js";
// import {CollectionController} from "./CollectionController.js";
// import {LibraryRenderer} from "./LibraryRenderer.js";

// Shared objects
const settings = LibrarySettings.getInstance();
const libraryEmail = "library@example.com";
const notifier = new EmailAdapter(new EmailService(libraryEmail));
const holdNotifier = new HoldNotifier(notifier);
const catalog = new Catalog(holdNotifier);

// Controllers and scheduler
const circulation = new CirculationController(catalog, settings);
const studentController = new StudentController(catalog, settings);
// const collectionController = new CollectionController(catalog, settings);
const reminder = new ReminderScheduler(catalog, settings, notifier);

// Starting data: students
const students = [];
students.push(new Student('Erion Elezaj', 432423, 'erionexample@example.com'));
students.push(new Student('Dren Veliu', 343433, 'drenexample@example.com'));
students.push(new Student('Lorand Pervizaj', 123734, 'lorand@example.com'));

// Starting data: books and copies
const b1 = catalog.addBook("How the Human Body Works", "9780132350884", "John Doe");
b1.addCopy('B1-1');
b1.addCopy('B1-2');
b1.addCopy('B1-3');
const b2 = catalog.addBook("Cybersecurity 101", "1453133230576", "Amanda Morgan");
b2.addCopy('B2-1');
b2.addCopy('B2-2');
const b3 = catalog.addBook("Discrete Mathematics", "56475646564", "Lucia Martinez");
b3.addCopy('B3-1');

// Starting data: one overdue loan, and one student waiting for that book
catalog.findCopy('B3-1').lendTo(students[1], new Date(2026, 10, 20));
studentController.reserveBook(students[2], b3);

// Daily checks, run once when the page opens
const today = new Date();
reminder.checkOverdueLoans(today);
reminder.checkExpiredHolds(today);

// new LibraryRenderer(studentController, circulation, collectionController, students, settings).start();
