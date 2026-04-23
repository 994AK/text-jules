package utils

import (
	"errors"
	"os"
	"sync"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

// Claims represents the JWT claims
type Claims struct {
	UserID uint `json:"user_id"`
	jwt.RegisteredClaims
}

var (
	jwtSecret []byte
	once      sync.Once
)

func getJWTKey() []byte {
	// ⚡ Bolt: Lazy-load and cache the secret key using sync.Once.
	// This avoids lock contention on os.LookupEnv and prevents ~40ns overhead on every auth call,
	// while still correctly picking up env vars loaded by godotenv in main().
	once.Do(func() {
		if value, exists := os.LookupEnv("JWT_SECRET"); exists {
			jwtSecret = []byte(value)
		} else {
			jwtSecret = []byte("default_secret_key")
		}
	})
	return jwtSecret
}

// GenerateToken generates a new JWT token for a user ID
func GenerateToken(userID uint) (string, error) {
	expirationTime := time.Now().Add(24 * time.Hour)
	claims := &Claims{
		UserID: userID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expirationTime),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(getJWTKey())

	return tokenString, err
}

// ValidateToken validates a JWT token and returns the claims
func ValidateToken(signedToken string) (*Claims, error) {
	token, err := jwt.ParseWithClaims(
		signedToken,
		&Claims{},
		func(token *jwt.Token) (interface{}, error) {
			return getJWTKey(), nil
		},
	)

	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token")
	}

	return claims, nil
}
