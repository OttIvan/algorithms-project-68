.PHONY: install test lint lint-fix test-coverage

install:
	npm ci

test:
	npm test

lint:
	npm run lint

lint-fix:
	npm run lint:fix

test-coverage:
	npm run test:coverage