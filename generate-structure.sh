#!/bin/bash

# Tesla Valet — Modular Folder Structure Generator
# Usage: ./generate-structure.sh

set -e

PROJECT_ROOT="tesla-valet"

echo "📁 Generating modular architecture for $PROJECT_ROOT..."

# ============================================================================
# DOMAIN LAYER — Entities & Contracts
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/domain/entities"
mkdir -p "$PROJECT_ROOT/src/domain/interfaces"

# ============================================================================
# INFRASTRUCTURE LAYER — Data Access & Storage
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/infrastructure/repositories"
mkdir -p "$PROJECT_ROOT/src/infrastructure/storage"
mkdir -p "$PROJECT_ROOT/src/infrastructure/config"

# ============================================================================
# APPLICATION LAYER — Business Logic & DTOs
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/application/services"
mkdir -p "$PROJECT_ROOT/src/application/dto"
mkdir -p "$PROJECT_ROOT/src/application/exceptions"

# ============================================================================
# PRESENTATION LAYER — API Routes
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/presentation/api/cars"
mkdir -p "$PROJECT_ROOT/src/presentation/api/events"
mkdir -p "$PROJECT_ROOT/src/presentation/api/middleware"

# ============================================================================
# UI LAYER — React Components
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/ui/components/employee"
mkdir -p "$PROJECT_ROOT/src/ui/components/attendant"
mkdir -p "$PROJECT_ROOT/src/ui/components/common"
mkdir -p "$PROJECT_ROOT/src/ui/components/layouts"
mkdir -p "$PROJECT_ROOT/src/ui/hooks"
mkdir -p "$PROJECT_ROOT/src/ui/pages/attendant"
mkdir -p "$PROJECT_ROOT/src/ui/styles"

# ============================================================================
# SHARED LAYER — Types, Utils, Constants
# ============================================================================

mkdir -p "$PROJECT_ROOT/src/shared/types"
mkdir -p "$PROJECT_ROOT/src/shared/utils"
mkdir -p "$PROJECT_ROOT/src/shared/constants"
mkdir -p "$PROJECT_ROOT/src/shared/validators"

# ============================================================================
# Root Config & Build Files
# ============================================================================

mkdir -p "$PROJECT_ROOT/public"

# ============================================================================
# Print tree
# ============================================================================

echo ""
echo "✅ Folder structure created successfully!"
echo ""
echo "📊 Architecture tree:"
echo ""

tree -L 4 "$PROJECT_ROOT/src" 2>/dev/null || find "$PROJECT_ROOT/src" -type d | sort | sed 's|[^/]*/|  |g'

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 LAYER SUMMARY:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cat << 'EOF'

🏛️  DOMAIN LAYER (src/domain/)
   └─ Contracts & pure entities (ZERO dependencies)
      • entities/ — ValetEvent, Car, Employee, Attendant
      • interfaces/ — ICarRepository, IEventRepository, IRepository, etc.

🔌 INFRASTRUCTURE LAYER (src/infrastructure/)
   └─ Data access & external concerns (Dependency Inversion)
      • repositories/ — CarRepository, EventRepository implementations
      • storage/ — InMemoryStore (current), future: DatabaseStore
      • config/ — DatabaseConfig, strategy factory
      ⭐ Strategy Pattern: RepositoryFactory swaps implementations

⚙️  APPLICATION LAYER (src/application/)
   └─ Business logic, decoupled from delivery mechanism
      • services/ — ValetService, EventService, LocationService
      • dto/ — CreateEventDTO, ClaimEventDTO, ParkEventDTO
      • exceptions/ — ConflictException, NotFoundException, etc.

🌐 PRESENTATION LAYER (src/presentation/)
   └─ API routes (Next.js App Router)
      • api/cars/ — GET, GET:id
      • api/events/ — GET, POST, GET:id, PATCH:id, /lookup
      • middleware/ — errorHandler, requestValidator

🎨 UI LAYER (src/ui/)
   └─ React components & hooks
      • components/employee/ — CarCard, EventTracker, QRDisplay
      • components/attendant/ — ScanInput, OutboundFlow, ReturnFlow
      • components/common/ — LoadingState, ErrorState, StatusBadge
      • hooks/ — useEvent, useGeolocation, usePolling, useQRScanner
      • pages/ — page.tsx (App Router)

🔗 SHARED LAYER (src/shared/)
   └─ Cross-cutting types & utilities
      • types/ — Shared TS interfaces (Car, Event, Employee)
      • utils/ — qrParser, locationUtils, errorFormatter
      • constants/ — eventStatuses, seedData, errorCodes
      • validators/ — Input validation

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎯 SOLID PRINCIPLES IN ACTION:

✓ Single Responsibility
  Each file has ONE reason to change
  e.g., EventService doesn't know HTTP, API doesn't know business rules

✓ Open/Closed
  Infrastructure layer is closed for modification, open for extension
  Add DatabaseRepository without touching domain or services

✓ Liskov Substitution
  All repositories implement IRepository interface
  CarRepository, DatabaseCarRepository both drop in seamlessly

✓ Interface Segregation
  ICarRepository, IEventRepository separate from IRepository
  Services depend only on interfaces they use

✓ Dependency Inversion
  Application & Presentation depend on Domain interfaces
  Infrastructure (concrete implementations) points UP to Domain

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🔄 STRATEGY PATTERN FLOW (Mock → Real DB):

Today (InMemory):
  RepositoryFactory.createCarRepository()
  └─ returns InMemoryCarRepository (data in RAM)

Tomorrow (PostgreSQL):
  RepositoryFactory.createCarRepository()
  └─ returns DatabaseCarRepository (data in DB)

⚡ Zero changes needed in EventService, ValetService, or API routes!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EOF

echo ""
echo "🚀 Next steps:"
echo ""
echo "1. cd $PROJECT_ROOT"
echo "2. npm install"
echo "3. npm install qrcode.react"
echo "4. Start writing:"
echo "   • src/shared/types/index.ts — Define Car, Event, Employee types"
echo "   • src/domain/interfaces/ — Define repository contracts"
echo "   • src/infrastructure/storage/InMemoryStore.ts — Mock data"
echo "   • src/infrastructure/repositories/ — Implement repositories"
echo "   • src/application/services/ — Write business logic"
echo "   • src/presentation/api/ — Build route handlers"
echo "   • src/ui/components/ — Build React UI"
echo ""
echo "✨ All set!"
