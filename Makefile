# ==================================================
# HYDROPRESS - Build and automation system
# Laboratorny trening
# Compatible with Windows and Linux
# ==================================================

# Konfiguracia projektu

PYTHON = python
NODE = node

PORT = 8000

SOURCE_DIR = data
DIST_DIR = dist

.DEFAULT_GOAL := help

.PHONY: help run check test build clean


# 1. Zobrazenie dostupnych prikazov

help:
	@echo ==================================================
	@echo HYDROPRESS - Project automation
	@echo ==================================================
	@echo make help  - Show available commands
	@echo make run   - Start local web server
	@echo make check - Validate source code syntax
	@echo make test  - Run automated tests
	@echo make build - Create distribution files
	@echo make clean - Remove generated files
	@echo ==================================================


# 2. Spustenie lokalneho weboveho servera

run:
	@echo Starting HydroPress web server...
	$(PYTHON) -m http.server $(PORT) --bind 127.0.0.1 --directory $(SOURCE_DIR)


# 3. Kontrola syntaxe zdrojovych suborov

check:
	@echo Checking JavaScript source files...
	$(NODE) --check data/app.js
	$(NODE) --check data/calculations.js
	$(NODE) --check data/simulation.js
	$(NODE) --check data/visualization.js
	$(NODE) --check data/charts.js
	$(NODE) --check data/history.js
	@echo Checking test files...
	$(NODE) --check tests/calculations.test.js
	$(NODE) --check tests/simulation.test.js
	$(NODE) --check tests/history.test.js
	@echo Checking JSON configuration...
	$(PYTHON) -c "import json; json.load(open('package.json', encoding='utf-8'))"
	@echo All syntax checks passed.


# 4. Automatizovane testovanie projektu

test:
	@echo Running HydroPress automated tests...
	$(NODE) --test
	@echo All automated tests passed.


# 5. Vytvorenie distribucnej verzie

# 5. Vytvorenie distribucnej verzie

build: clean
	@echo Building HydroPress distribution...
	$(NODE) -e "require('node:fs').cpSync('$(SOURCE_DIR)', '$(DIST_DIR)', {recursive: true})"
	@echo Distribution successfully created in $(DIST_DIR)/


# 6. Odstranenie vygenerovanych suborov

clean:
	@echo Cleaning generated files...
	$(NODE) -e "require('node:fs').rmSync('$(DIST_DIR)', {recursive: true, force: true, maxRetries: 5, retryDelay: 200})"
	@echo Project successfully cleaned.

