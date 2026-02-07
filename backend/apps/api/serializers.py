from rest_framework import serializers
from .models import User, Spot, Journey, JourneySpot, Review, SpotStory, HomePage, ServiceItem, ServicesPage, JourneyPackage, JourneyPage, DesignTrailFeature, DesignTrailPage, StoriesPage, OurStoryPage, CommunityPage


class UserSerializer(serializers.ModelSerializer):
    is_admin = serializers.ReadOnlyField()
    
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'phone', 'avatar', 'provider', 'role', 'is_active', 'is_admin', 'joined_at']
        read_only_fields = ['id', 'joined_at', 'is_admin']


class SpotSerializer(serializers.ModelSerializer):
    class Meta:
        model = Spot
        fields = ['id', 'name', 'description', 'image', 'category', 'ideal_time', 
                  'rush_hour', 'latitude', 'longitude', 'entry_fee']
        read_only_fields = ['id']


class JourneySpotSerializer(serializers.ModelSerializer):
    spot = SpotSerializer(read_only=True)
    spot_id = serializers.PrimaryKeyRelatedField(queryset=Spot.objects.all(), source='spot', write_only=True)

    class Meta:
        model = JourneySpot
        fields = ['spot', 'spot_id', 'order', 'is_visited']


class JourneySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), source='user', write_only=True)
    spots = JourneySpotSerializer(source='journeyspot_set', many=True, read_only=True)
    spot_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = Journey
        fields = ['id', 'name', 'start_date', 'end_date', 'status', 'user', 'user_id', 
                  'spots', 'spot_ids', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        spot_ids = validated_data.pop('spot_ids', [])
        journey = Journey.objects.create(**validated_data)
        
        # Add spots with order
        for index, spot_id in enumerate(spot_ids):
            JourneySpot.objects.create(
                journey=journey,
                spot_id=spot_id,
                order=index + 1,
                is_visited=False
            )
        
        return journey

    def update(self, instance, validated_data):
        spot_ids = validated_data.pop('spot_ids', None)
        
        # Update basic fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Update spots if provided
        if spot_ids is not None:
            JourneySpot.objects.filter(journey=instance).delete()
            for index, spot_id in enumerate(spot_ids):
                JourneySpot.objects.create(
                    journey=instance,
                    spot_id=spot_id,
                    order=index + 1,
                    is_visited=False
                )
        
        return instance

class ReviewSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ['id', 'user', 'reviewer_name', 'tour_type', 'verdict', 'detail', 'rating', 'image', 'created_at']
        read_only_fields = ['id', 'created_at']


class SpotStorySerializer(serializers.ModelSerializer):
    spot = SpotSerializer(read_only=True)
    spot_id = serializers.PrimaryKeyRelatedField(queryset=Spot.objects.all(), source='spot', write_only=True)
    
    class Meta:
        model = SpotStory
        fields = ['id', 'spot', 'spot_id', 'title', 'story_text', 'time_of_day', 'specific_time', 'image', 'created_at']
        read_only_fields = ['id', 'created_at']


# --- New Content Serializers ---

class HomePageSerializer(serializers.ModelSerializer):
    class Meta:
        model = HomePage
        fields = '__all__'


class ServiceItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceItem
        fields = ['id', 'title', 'icon', 'desc', 'order']
        read_only_fields = ['id']


class ServicesPageSerializer(serializers.ModelSerializer):
    items = ServiceItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = ServicesPage
        fields = '__all__'


class JourneyPackageSerializer(serializers.ModelSerializer):
    spots = serializers.SerializerMethodField()
    spot_ids = serializers.ListField(
        child=serializers.IntegerField(),
        write_only=True,
        required=False
    )
    
    class Meta:
        model = JourneyPackage
        fields = ['id', 'title', 'desc', 'image', 'image2', 'spots', 'spot_ids', 'order']

    def get_spots(self, obj):
        return SpotSerializer(obj.spots.all(), many=True).data


class JourneyPageSerializer(serializers.ModelSerializer):
    packages = JourneyPackageSerializer(many=True, read_only=True)

    class Meta:
        model = JourneyPage
        fields = '__all__'


class DesignTrailFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = DesignTrailFeature
        fields = ['id', 'title', 'desc', 'icon', 'order']
        read_only_fields = ['id']


class DesignTrailPageSerializer(serializers.ModelSerializer):
    features = DesignTrailFeatureSerializer(many=True, read_only=True)

    class Meta:
        model = DesignTrailPage
        fields = '__all__'


class StoriesPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoriesPage
        fields = '__all__'


class OurStoryPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = OurStoryPage
        fields = '__all__'


class CommunityPageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityPage
        fields = '__all__'
