const {
    getBorrowingReport,
    getDailyBorrowingReport,
    getWeeklyBorrowingReport,
    getLowStockBooks
} = require('../models/reportModel');

// Get borrowing report by date range
const getBorrowingReportByDate = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        if (!start_date || !end_date) {
            return res.status(400).json({
                message: 'Please provide both start_date and end_date.'
            });
        }

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(start_date) || !datePattern.test(end_date)) {
            return res.status(400).json({
                message: 'Dates must use YYYY-MM-DD format.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                message: 'Start date cannot be later than end date.'
            });
        }

        const reports = await getBorrowingReport(start_date, end_date);

        return res.status(200).json({
            message: 'Borrowing report retrieved successfully!',
            totalRecords: reports.length,
            reports
        });

    } catch (error) {
        console.error('Error retrieving borrowing report:', error);

        return res.status(500).json({
            message: 'Server error while retrieving borrowing report.'
        });
    }
};

// Get daily borrowing report
const getDailyBorrowingReportByDate = async (req, res) => {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: 'Please provide a date.'
            });
        }

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(date)) {
            return res.status(400).json({
                message: 'Date must use YYYY-MM-DD format.'
            });
        }

        const reports = await getDailyBorrowingReport(date);

        return res.status(200).json({
            message: 'Daily borrowing report retrieved successfully!',
            date,
            totalRecords: reports.length,
            reports
        });

    } catch (error) {
        console.error('Error retrieving daily borrowing report:', error);

        return res.status(500).json({
            message: 'Server error while retrieving daily borrowing report.'
        });
    }
};

// Get weekly borrowing report
const getWeeklyBorrowingReportByDate = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        if (!start_date || !end_date) {
            return res.status(400).json({
                message: 'Please provide both start_date and end_date.'
            });
        }

        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(start_date) || !datePattern.test(end_date)) {
            return res.status(400).json({
                message: 'Dates must use YYYY-MM-DD format.'
            });
        }

        if (start_date > end_date) {
            return res.status(400).json({
                message: 'Start date cannot be later than end date.'
            });
        }

        const reports = await getWeeklyBorrowingReport(start_date, end_date);

        return res.status(200).json({
            message: 'Weekly borrowing report retrieved successfully!',
            start_date,
            end_date,
            totalRecords: reports.length,
            reports
        });

    } catch (error) {
        console.error('Error retrieving weekly borrowing report:', error);

        return res.status(500).json({
            message: 'Server error while retrieving weekly borrowing report.'
        });
    }
};

// Get low-stock books report
const getLowStockBooksReport = async (req, res) => {
    try {
        const books = await getLowStockBooks();

        return res.status(200).json({
            message: 'Low-stock books report retrieved successfully!',
            totalRecords: books.length,
            books
        });

    } catch (error) {
        console.error('Error retrieving low-stock books:', error);

        return res.status(500).json({
            message: 'Server error while retrieving low-stock books.'
        });
    }
};

module.exports = {
    getBorrowingReportByDate,
    getDailyBorrowingReportByDate,
    getWeeklyBorrowingReportByDate,
    getLowStockBooksReport
};