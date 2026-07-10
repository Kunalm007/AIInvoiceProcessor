const gulp = require('gulp');
const sourcemaps = require('gulp-sourcemaps');
const uglify = require('gulp-uglify');
const concat = require('gulp-concat');
const rename = require('gulp-rename');

// Minify and combine all NetSuite scripts
gulp.task('scripts', function() {
    return gulp.src('src/**/*.js')
        .pipe(sourcemaps.init())
        .pipe(concat('bundle.js'))
        .pipe(uglify())
        .pipe(sourcemaps.write('.'))
        .pipe(gulp.dest('dist'));
});

// Copy files to deployment directory
gulp.task('copy', function() {
    return gulp.src(['src/**/*.js', 'manifest.xml'])
        .pipe(gulp.dest('dist'));
});

gulp.task('default', gulp.series(['scripts', 'copy']));